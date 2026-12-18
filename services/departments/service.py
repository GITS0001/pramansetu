"""Core business logic for Revenue, Land, and RTI department issuers."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.canonical import canonical_str
from pramansetu_core.crypto import compute_commitment, generate_keypair, generate_salt, parse_lowercase_hex
from pramansetu_core.entries import build_entry, utc_now_iso
from pramansetu_core.packaging import QR_MAX_BYTES, encode_package

from services.departments.config import ClockFn, DepartmentSettings
from services.departments.models import DepartmentRecordRow

DEPARTMENTS = ("revenue", "land", "rti")


class DepartmentError(Exception):
    """Structured HTTP-mapped error for department operations."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def _load_or_create_dept_keypair(keys_dir: str, dept: str) -> tuple[bytes, bytes]:
    key_dir = Path(keys_dir)
    key_dir.mkdir(parents=True, exist_ok=True)
    priv_path = key_dir / f"{dept}.key"
    pub_path = key_dir / f"{dept}.pub"

    if priv_path.exists() and pub_path.exists():
        priv = parse_lowercase_hex(priv_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name=f"{dept}_priv")
        pub = parse_lowercase_hex(pub_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name=f"{dept}_pub")
        return priv, pub

    priv, pub = generate_keypair()
    priv_path.write_text(priv.hex() + "\n", encoding="utf-8")
    os.chmod(priv_path, 0o600)
    pub_path.write_text(pub.hex() + "\n", encoding="utf-8")
    return priv, pub


class DepartmentService:
    """Manages Revenue, Land, and RTI record issuance, corrections, and revocations."""

    def __init__(
        self,
        settings: DepartmentSettings,
        session_factory: sessionmaker[Session],
        *,
        log_client: httpx.Client | None = None,
        clock: ClockFn | None = None,
    ) -> None:
        self.settings = settings
        self.session_factory = session_factory
        self.clock = clock
        self._owns_client = log_client is None
        self.log_client = log_client or httpx.Client(base_url=settings.log_url, timeout=10.0)
        self._keys: dict[str, tuple[str, bytes, bytes]] = {}
        for dept in DEPARTMENTS:
            priv, pub = _load_or_create_dept_keypair(settings.keys_dir, dept)
            self._keys[dept] = (f"{dept}-key-1", priv, pub)
        self._log_pub_hex: str | None = None

    def close(self) -> None:
        if self._owns_client:
            self.log_client.close()

    def _load_keypair_for_id(self, dept: str, key_id: str) -> tuple[bytes, bytes] | None:
        """Load private/public keypair for key_id from KEYS_DIR if present."""
        key_dir = Path(self.settings.keys_dir)
        # Support both <key_id>.key (rotated keys) and <dept>.key (initial <dept>-key-1)
        candidates = [(key_dir / f"{key_id}.key", key_dir / f"{key_id}.pub")]
        if key_id == f"{dept}-key-1":
            candidates.append((key_dir / f"{dept}.key", key_dir / f"{dept}.pub"))
        for priv_p, pub_p in candidates:
            if priv_p.exists() and pub_p.exists():
                priv = parse_lowercase_hex(priv_p.read_text(encoding="utf-8").strip(), expected_bytes=32)
                pub = parse_lowercase_hex(pub_p.read_text(encoding="utf-8").strip(), expected_bytes=32)
                return priv, pub
        return None

    def _refresh_log_keys(self) -> dict[str, Any]:
        resp = self.log_client.get("/log/keys")
        resp.raise_for_status()
        data = resp.json()
        self._log_pub_hex = data["log_pub"]
        return data

    def _get_log_pub(self) -> str:
        if self._log_pub_hex is None:
            self._refresh_log_keys()
        assert self._log_pub_hex is not None
        return self._log_pub_hex

    def _validate_dept(self, dept: str) -> tuple[str, bytes, bytes]:
        """Resolve the active signing key for dept (highest enrolled_index, not revoked, key file present)."""
        if dept not in DEPARTMENTS:
            raise DepartmentError(404, f"Unknown department: {dept!r}")
        keys_data = self._refresh_log_keys()
        active_candidates = [
            k
            for k in keys_data.get("keys", [])
            if k.get("dept") == dept
            and k.get("status") == "active"
            and k.get("revoked_index") is None
        ]
        # Highest enrolled_index first
        active_candidates.sort(key=lambda k: int(k.get("enrolled_index", -1)), reverse=True)
        for cand in active_candidates:
            kid = cand["key_id"]
            pair = self._load_keypair_for_id(dept, kid)
            if pair is not None and pair[1].hex() == cand["public_key_hex"]:
                return kid, pair[0], pair[1]
        raise DepartmentError(
            409,
            f"No active enrolled signing key available for department {dept!r} (key not enrolled or revoked)",
        )

    def _append_and_build_package(
        self,
        *,
        dept: str,
        ref: str,
        version: int,
        kind: str,
        prev_version: int | None,
        record: dict[str, Any],
        issuer_priv: bytes,
        issuer_pub: bytes,
        key_id: str,
        claimed_date: str | None = None,
    ) -> tuple[dict[str, Any], bytes, str]:
        salt = generate_salt()
        commitment = compute_commitment(record, salt)
        effective_date = claimed_date if claimed_date is not None else utc_now_iso(clock=self.clock)[:10]
        entry = build_entry(
            commitment=commitment,
            dept=dept,
            key_id=key_id,
            ref=ref,
            version=version,
            claimed_date=effective_date,
            kind=kind,
            prev_version=prev_version,
            private_key=issuer_priv,
        )
        resp = self.log_client.post("/log/append", json=entry)
        if resp.status_code >= 400:
            raise DepartmentError(resp.status_code, f"Trust Log rejected entry: {resp.text}")
        append_data = resp.json()
        logged_entry = append_data["entry"]
        index = append_data["index"]
        checkpoint = append_data["checkpoint"]

        proof_resp = self.log_client.get(
            "/log/proof/inclusion",
            params={"index": index, "tree_size": checkpoint["size"]},
        )
        proof_resp.raise_for_status()
        proof = proof_resp.json()["proof"]

        package = {
            "record": record,
            "salt": salt.hex(),
            "entry": logged_entry,
            "index": index,
            "proof": proof,
            "checkpoint": checkpoint,
            "issuer_pub": issuer_pub.hex(),
            "log_pub": self._get_log_pub(),
        }
        return package, salt, commitment

    def issue_record(
        self,
        dept: str,
        record: dict[str, Any],
        *,
        claimed_date: str | None = None,
    ) -> dict[str, Any]:
        """Issue a new synthetic record for dept, log its commitment, and return its proof package."""
        key_id, priv, pub = self._validate_dept(dept)
        ref = f"{dept}-{os.urandom(6).hex()}"
        package, salt, commitment = self._append_and_build_package(
            dept=dept,
            ref=ref,
            version=1,
            kind="issue",
            prev_version=None,
            record=record,
            issuer_priv=priv,
            issuer_pub=pub,
            key_id=key_id,
            claimed_date=claimed_date,
        )
        with self.session_factory() as session:
            row = DepartmentRecordRow(
                dept=dept,
                ref=ref,
                version=1,
                record_json=canonical_str(record),
                salt_hex=salt.hex(),
                commitment=commitment,
                entry_json=canonical_str(package["entry"]),
                log_index=package["index"],
                status="active",
                created_at=utc_now_iso(clock=self.clock),
            )
            session.add(row)
            session.commit()
        return package

    def _get_latest_row(self, session: Session, dept: str, ref: str) -> DepartmentRecordRow:
        row = session.execute(
            select(DepartmentRecordRow)
            .where(DepartmentRecordRow.dept == dept, DepartmentRecordRow.ref == ref)
            .order_by(DepartmentRecordRow.version.desc())
            .limit(1)
        ).scalar_one_or_none()
        if row is None:
            raise DepartmentError(404, f"Record {ref!r} not found in department {dept!r}")
        return row

    def correct_record(self, dept: str, ref: str, new_record: dict[str, Any]) -> dict[str, Any]:
        """Issue a linked correction (version+1) for an existing active record."""
        key_id, priv, pub = self._validate_dept(dept)
        with self.session_factory() as session:
            latest = self._get_latest_row(session, dept, ref)
            if latest.status == "revoked":
                raise DepartmentError(409, f"Record {ref!r} is already revoked")
            next_version = latest.version + 1
            package, salt, commitment = self._append_and_build_package(
                dept=dept,
                ref=ref,
                version=next_version,
                kind="correct",
                prev_version=latest.version,
                record=new_record,
                issuer_priv=priv,
                issuer_pub=pub,
                key_id=key_id,
            )
            latest.status = "superseded"
            new_row = DepartmentRecordRow(
                dept=dept,
                ref=ref,
                version=next_version,
                record_json=canonical_str(new_record),
                salt_hex=salt.hex(),
                commitment=commitment,
                entry_json=canonical_str(package["entry"]),
                log_index=package["index"],
                status="active",
                created_at=utc_now_iso(clock=self.clock),
            )
            session.add(new_row)
            session.commit()
        return package

    def revoke_record(self, dept: str, ref: str, reason: str = "revoked") -> dict[str, Any]:
        """Revoke an existing record by logging a linked tombstone entry."""
        key_id, priv, pub = self._validate_dept(dept)
        tombstone = {"revoked_ref": ref, "reason": reason}
        with self.session_factory() as session:
            latest = self._get_latest_row(session, dept, ref)
            if latest.status == "revoked":
                raise DepartmentError(409, f"Record {ref!r} is already revoked")
            next_version = latest.version + 1
            package, salt, commitment = self._append_and_build_package(
                dept=dept,
                ref=ref,
                version=next_version,
                kind="revoke",
                prev_version=latest.version,
                record=tombstone,
                issuer_priv=priv,
                issuer_pub=pub,
                key_id=key_id,
            )
            latest.status = "superseded"
            new_row = DepartmentRecordRow(
                dept=dept,
                ref=ref,
                version=next_version,
                record_json=canonical_str(tombstone),
                salt_hex=salt.hex(),
                commitment=commitment,
                entry_json=canonical_str(package["entry"]),
                log_index=package["index"],
                status="revoked",
                created_at=utc_now_iso(clock=self.clock),
            )
            session.add(new_row)
            session.commit()
        return package

    def list_records(self, dept: str) -> list[dict[str, Any]]:
        if dept not in DEPARTMENTS:
            raise DepartmentError(404, f"Unknown department: {dept!r}")
        with self.session_factory() as session:
            rows = (
                session.execute(
                    select(DepartmentRecordRow)
                    .where(
                        DepartmentRecordRow.dept == dept,
                        DepartmentRecordRow.status != "superseded",
                    )
                    .order_by(DepartmentRecordRow.id.asc())
                )
                .scalars()
                .all()
            )
            return [
                {
                    "dept": r.dept,
                    "ref": r.ref,
                    "version": r.version,
                    "status": r.status,
                    "record": json.loads(r.record_json),
                    "log_index": r.log_index,
                    "created_at": r.created_at,
                }
                for r in rows
            ]

    def get_record(self, dept: str, ref: str) -> dict[str, Any]:
        if dept not in DEPARTMENTS:
            raise DepartmentError(404, f"Unknown department: {dept!r}")
        with self.session_factory() as session:
            r = self._get_latest_row(session, dept, ref)
            return {
                "dept": r.dept,
                "ref": r.ref,
                "version": r.version,
                "status": r.status,
                "record": json.loads(r.record_json),
                "log_index": r.log_index,
                "created_at": r.created_at,
            }

    def rebuild_package(self, dept: str, ref: str) -> dict[str, Any]:
        """Rebuild a fresh proof package for ref's current version from the latest log checkpoint."""
        if dept not in DEPARTMENTS:
            raise DepartmentError(404, f"Unknown department: {dept!r}")
        with self.session_factory() as session:
            row = self._get_latest_row(session, dept, ref)
            record = json.loads(row.record_json)
            salt_hex = row.salt_hex
            entry = json.loads(row.entry_json)
            index = row.log_index

        # Resolve the public key that actually signed this entry (even if later rotated/revoked)
        keys_data = self._refresh_log_keys()
        issuer_pub_hex: str | None = None
        for k in keys_data.get("keys", []):
            if k["key_id"] == entry["key_id"]:
                issuer_pub_hex = k["public_key_hex"]
                break
        if issuer_pub_hex is None:
            _, _, pub = self._keys[dept]
            issuer_pub_hex = pub.hex()

        cp_resp = self.log_client.get("/log/checkpoint")
        cp_resp.raise_for_status()
        checkpoint = cp_resp.json()

        proof_resp = self.log_client.get(
            "/log/proof/inclusion",
            params={"index": index, "tree_size": checkpoint["size"]},
        )
        proof_resp.raise_for_status()
        proof = proof_resp.json()["proof"]

        return {
            "record": record,
            "salt": salt_hex,
            "entry": entry,
            "index": index,
            "proof": proof,
            "checkpoint": checkpoint,
            "issuer_pub": issuer_pub_hex,
            "log_pub": self._get_log_pub(),
        }

    def build_qr_payload(self, dept: str, ref: str) -> dict[str, Any]:
        """Encode the current proof package for QR transport and report size/fit."""
        pkg = self.rebuild_package(dept, ref)
        payload = encode_package(pkg)
        size_bytes = len(payload.encode("ascii"))
        return {
            "payload": payload,
            "size_bytes": size_bytes,
            "fits_in_qr": size_bytes <= QR_MAX_BYTES,
        }

    def audit_export(self) -> list[dict[str, Any]]:
        """Export all department records, salts, and log indexes for the monitor."""
        with self.session_factory() as session:
            rows = session.execute(
                select(DepartmentRecordRow).order_by(DepartmentRecordRow.id.asc())
            ).scalars().all()
            return [
                {
                    "id": r.id,
                    "dept": r.dept,
                    "ref": r.ref,
                    "version": r.version,
                    "record": json.loads(r.record_json),
                    "salt": r.salt_hex,
                    "commitment": r.commitment,
                    "entry": json.loads(r.entry_json),
                    "log_index": r.log_index,
                    "status": r.status,
                    "created_at": r.created_at,
                }
                for r in rows
            ]
