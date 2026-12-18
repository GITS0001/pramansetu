"""Core business logic and integrity checks for the Trust Log service."""

from __future__ import annotations

import copy
import json
import os
import threading
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.canonical import canonical_str
from pramansetu_core.checkpoint import create_checkpoint, verify_checkpoint
from pramansetu_core.crypto import generate_keypair, parse_lowercase_hex, sha256_hex
from pramansetu_core.entries import (
    RECORD_CHAIN_KINDS,
    EntryValidationError,
    append_log_time,
    hash_log_entry,
    utc_now_iso,
    validate_entry_structure,
    verify_entry_signature,
)
from pramansetu_core.keys import (
    KEY_EVENT_KINDS,
    REASON_AFTER_KEY_REVOKE,
    REASON_NOT_REGISTRAR,
    REASON_REENROLLED,
    REASON_SIGNED_AFTER_REVOCATION,
    REASON_SIGNED_BEFORE_ENROLMENT,
    REASON_UNKNOWN_KEY,
    apply_key_event,
    check_department_entry,
    derive_key_history,
    public_key_commitment,
    target_key_id_from_ref,
)
from pramansetu_core.merkle import MerkleTree

from services.log.config import ClockFn, LogSettings
from services.log.models import CheckpointRow, EnrolledKeyRow, LogEntryRow

EXPECTED_APPEND_KEYS = frozenset(
    {
        "commitment",
        "dept",
        "key_id",
        "ref",
        "version",
        "claimed_date",
        "kind",
        "prev_version",
        "sig",
    }
)
ALLOWED_OPTIONAL_KEYS = frozenset({"compromised_from_index"})


class LogRejectError(Exception):
    """Structured 4xx rejection error from the Trust Log."""

    def __init__(self, status_code: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


def _load_or_create_log_keypair(keys_dir: str) -> tuple[bytes, bytes]:
    """Load or generate the log's Ed25519 keypair in keys_dir (never stored in DB)."""
    key_dir = Path(keys_dir)
    key_dir.mkdir(parents=True, exist_ok=True)
    priv_path = key_dir / "log_ed25519.key"
    pub_path = key_dir / "log_ed25519.pub"
    pubkeys_dir = os.environ.get("PUBKEYS_DIR", "").strip()

    if priv_path.exists() and pub_path.exists():
        priv = parse_lowercase_hex(priv_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name="log_priv")
        pub = parse_lowercase_hex(pub_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name="log_pub")
    else:
        priv, pub = generate_keypair()
        priv_path.write_text(priv.hex() + "\n", encoding="utf-8")
        os.chmod(priv_path, 0o600)
        pub_path.write_text(pub.hex() + "\n", encoding="utf-8")

    if pubkeys_dir:
        pdir = Path(pubkeys_dir)
        pdir.mkdir(parents=True, exist_ok=True)
        (pdir / "log_ed25519.pub").write_text(pub.hex() + "\n", encoding="utf-8")
    return priv, pub


class TrustLogService:
    """Thread-safe Trust Log service with startup integrity verification and logged key lifecycle."""

    def __init__(
        self,
        settings: LogSettings,
        session_factory: sessionmaker[Session],
        *,
        clock: ClockFn | None = None,
    ) -> None:
        self.settings = settings
        self.session_factory = session_factory
        self.clock = clock
        self._lock = threading.Lock()
        self._log_priv, self.log_pub = _load_or_create_log_keypair(settings.keys_dir)
        self.registrar_pub_hex = settings.registrar_pubkey_hex
        self.registrar_pub = parse_lowercase_hex(
            settings.registrar_pubkey_hex, expected_bytes=32, name="REGISTRAR_PUBKEY_HEX"
        )
        self.registrar_key_id = settings.registrar_key_id
        self._tree = MerkleTree()
        self._refs: dict[str, list[dict[str, Any]]] = {}
        self._keys: dict[str, dict[str, Any]] = {}
        self._one_shot_fork_cp: dict[str, Any] | None = None
        self.verify_startup_integrity()

    def verify_startup_integrity(self) -> None:
        """Rebuild MerkleTree and key history from DB; verify leaf hashes, checkpoint, and cache table."""
        with self.session_factory() as session:
            self._rebuild_and_verify(session)

    def reload_from_db(self) -> int:
        """Demo-only: reload in-memory tree, refs, and key history from log_entries."""
        with self._lock, self.session_factory() as session:
            rows = session.execute(select(LogEntryRow).order_by(LogEntryRow.idx.asc())).scalars().all()
            leaf_hashes: list[bytes] = []
            refs: dict[str, list[dict[str, Any]]] = {}
            entries: list[dict[str, Any]] = []
            for row in rows:
                entry = json.loads(row.entry_json)
                entries.append(entry)
                leaf_hashes.append(bytes.fromhex(row.leaf_hash))
                ref = entry.get("ref")
                if isinstance(ref, str):
                    refs.setdefault(ref, []).append(entry)
            self._tree = MerkleTree(leaf_hashes)
            self._refs = refs
            self._keys = derive_key_history(
                entries, registrar_key_id=self.registrar_key_id, registrar_pub=self.registrar_pub
            )["keys"]
            return self._tree.size

    def _rebuild_and_verify(self, session: Session) -> None:
        rows = session.execute(select(LogEntryRow).order_by(LogEntryRow.idx.asc())).scalars().all()
        leaf_hashes: list[bytes] = []
        refs: dict[str, list[dict[str, Any]]] = {}
        entries: list[dict[str, Any]] = []

        for expected_idx, row in enumerate(rows):
            if row.idx != expected_idx:
                raise RuntimeError(
                    f"Startup integrity check failed: expected idx {expected_idx}, got {row.idx}"
                )
            try:
                entry = json.loads(row.entry_json)
            except json.JSONDecodeError as exc:
                raise RuntimeError(f"Startup integrity check failed: corrupt JSON at idx {row.idx}") from exc

            recomputed = hash_log_entry(entry).hex()
            if recomputed != row.leaf_hash:
                raise RuntimeError(
                    f"Startup integrity check failed: leaf_hash mismatch at idx {row.idx}"
                )
            entries.append(entry)
            leaf_hashes.append(bytes.fromhex(recomputed))
            ref = entry.get("ref")
            if isinstance(ref, str):
                refs.setdefault(ref, []).append(entry)

        tree = MerkleTree(leaf_hashes)

        latest_cp = session.execute(
            select(CheckpointRow).order_by(CheckpointRow.id.desc()).limit(1)
        ).scalar_one_or_none()

        if len(rows) > 0:
            if latest_cp is None:
                raise RuntimeError("Startup integrity check failed: entries exist but no checkpoint stored")
            cp_dict = json.loads(latest_cp.sig_json)
            if not verify_checkpoint(cp_dict, self.log_pub):
                raise RuntimeError("Startup integrity check failed: latest checkpoint signature invalid")
            if latest_cp.size > tree.size:
                raise RuntimeError(
                    f"Startup integrity check failed: checkpoint size {latest_cp.size} > tree size {tree.size}"
                )
            expected_root = tree.root(latest_cp.size).hex()
            if latest_cp.root != expected_root or cp_dict.get("root") != expected_root:
                raise RuntimeError(
                    f"Startup integrity check failed: checkpoint root {latest_cp.root} != rebuilt {expected_root}"
                )
        elif latest_cp is not None:
            cp_dict = json.loads(latest_cp.sig_json)
            if not verify_checkpoint(cp_dict, self.log_pub):
                raise RuntimeError("Startup integrity check failed: empty-tree checkpoint signature invalid")
            if latest_cp.size != 0 or latest_cp.root != tree.root(0).hex():
                raise RuntimeError("Startup integrity check failed: non-zero checkpoint on empty log")

        # Derive key history from log entries and verify enrolled_keys cache table matches it
        derived = derive_key_history(
            entries, registrar_key_id=self.registrar_key_id, registrar_pub=self.registrar_pub
        )
        derived_keys = derived["keys"]
        cache_rows = {
            r.key_id: r
            for r in session.execute(select(EnrolledKeyRow)).scalars().all()
        }
        if set(cache_rows.keys()) != set(derived_keys.keys()):
            raise RuntimeError(
                "Startup integrity check failed: enrolled_keys cache keys differ from logged key events"
            )
        for kid, drec in derived_keys.items():
            crow = cache_rows[kid]
            expected_status = "revoked" if drec["revoked_index"] is not None else "active"
            try:
                pub_commit = sha256_hex(bytes.fromhex(crow.public_key_hex))
            except ValueError as exc:
                raise RuntimeError(
                    f"Startup integrity check failed: enrolled_keys[{kid}] invalid hex"
                ) from exc
            if (
                crow.dept != drec["dept"]
                or crow.status != expected_status
                or crow.enrolled_index != drec["enrolled_index"]
                or crow.revoked_index != drec["revoked_index"]
                or crow.compromised_from_index != drec["compromised_from_index"]
                or pub_commit != drec["commitment"]
            ):
                raise RuntimeError(
                    f"Startup integrity check failed: enrolled_keys cache disagrees with log entries for {kid}"
                )

        self._tree = tree
        self._refs = refs
        self._keys = derived_keys

    def list_keys(self) -> list[dict[str, Any]]:
        with self.session_factory() as session:
            rows = session.execute(select(EnrolledKeyRow).order_by(EnrolledKeyRow.enrolled_index.asc())).scalars().all()
            return [
                {
                    "key_id": r.key_id,
                    "dept": r.dept,
                    "public_key_hex": r.public_key_hex,
                    "status": r.status,
                    "enrolled_index": r.enrolled_index,
                    "revoked_index": r.revoked_index,
                    "compromised_from_index": r.compromised_from_index,
                    "enrolled_at": r.enrolled_at,
                }
                for r in rows
            ]

    def append_entry(self, body: dict[str, Any]) -> dict[str, Any]:
        """Validate, timestamp, append, update key cache (for key events), and checkpoint atomically."""
        if not isinstance(body, dict):
            raise LogRejectError(422, "malformed_entry", "Body must be a JSON object")

        raw = dict(body)
        is_key_event = raw.get("kind") in KEY_EVENT_KINDS
        supplied_pubkey_hex: str | None = None
        if is_key_event and "public_key_hex" in raw:
            supplied_pubkey_hex = raw.pop("public_key_hex")

        keys_set = set(raw.keys())
        extra = keys_set - EXPECTED_APPEND_KEYS - ALLOWED_OPTIONAL_KEYS
        missing = EXPECTED_APPEND_KEYS - keys_set
        if extra or missing:
            raise LogRejectError(
                422,
                "malformed_entry",
                "Entry must contain exactly the expected fields without log_time or extra fields",
            )
        try:
            validate_entry_structure(raw, require_log_time=False)
        except EntryValidationError as exc:
            raise LogRejectError(422, "malformed_entry", str(exc)) from exc

        with self._lock, self.session_factory() as session:
            next_idx = self._tree.size
            kind = raw["kind"]
            ref = raw["ref"]

            if is_key_event:
                if not isinstance(supplied_pubkey_hex, str):
                    raise LogRejectError(
                        422,
                        "malformed_entry",
                        "Key events require public_key_hex in the request body",
                    )
                try:
                    pub_bytes = parse_lowercase_hex(supplied_pubkey_hex, expected_bytes=32, name="public_key_hex")
                except ValueError as exc:
                    raise LogRejectError(422, "malformed_entry", str(exc)) from exc
                if public_key_commitment(pub_bytes) != raw["commitment"]:
                    raise LogRejectError(
                        422,
                        "malformed_entry",
                        "Key event commitment does not match SHA-256(public_key_hex)",
                    )

                keys_copy = copy.deepcopy(self._keys)
                reason = apply_key_event(
                    keys_copy,
                    raw,
                    next_idx,
                    registrar_key_id=self.registrar_key_id,
                    registrar_pub=self.registrar_pub,
                )
                if reason is not None:
                    if reason == REASON_NOT_REGISTRAR:
                        raise LogRejectError(400, "bad_signature", reason)
                    if reason == REASON_REENROLLED:
                        raise LogRejectError(409, "duplicate_version", reason)
                    if reason == REASON_AFTER_KEY_REVOKE:
                        raise LogRejectError(409, "after_revoke", reason)
                    raise LogRejectError(422, "malformed_entry", reason)
                target_kid = target_key_id_from_ref(ref)
                assert target_kid is not None
            else:
                # Department entry: check key status by LOG ORDER
                dept_reason = check_department_entry(self._keys, raw, next_idx)
                if dept_reason == REASON_UNKNOWN_KEY:
                    raise LogRejectError(404, "unknown_key", f"Unknown key_id: {raw['key_id']!r}")
                if dept_reason in (REASON_SIGNED_AFTER_REVOCATION, REASON_SIGNED_BEFORE_ENROLMENT):
                    raise LogRejectError(403, "key_not_active", dept_reason)

                key_row = session.get(EnrolledKeyRow, raw["key_id"])
                if key_row is None or key_row.dept != raw["dept"]:
                    raise LogRejectError(
                        403,
                        "unknown_key",
                        f"Key {raw['key_id']!r} does not belong to dept {raw['dept']!r}",
                    )
                pub_bytes = bytes.fromhex(key_row.public_key_hex)
                if not verify_entry_signature(raw, pub_bytes):
                    raise LogRejectError(400, "bad_signature", "Issuer Ed25519 signature verification failed")

                version = raw["version"]
                prev_version = raw["prev_version"]
                if kind in RECORD_CHAIN_KINDS:
                    history = [
                        e for e in self._refs.get(ref, []) if e.get("kind") in RECORD_CHAIN_KINDS
                    ]
                    if not history:
                        if version != 1:
                            raise LogRejectError(409, "version_gap", f"Initial entry must have version=1, got {version}")
                        if prev_version is not None:
                            raise LogRejectError(400, "bad_prev_version", "Initial entry must have prev_version=null")
                        if kind != "issue":
                            raise LogRejectError(422, "malformed_entry", "First entry for a ref must have kind='issue'")
                    else:
                        latest = history[-1]
                        if latest["kind"] == "revoke":
                            raise LogRejectError(409, "after_revoke", f"Ref {ref!r} is already revoked")
                        if version <= latest["version"]:
                            raise LogRejectError(
                                409,
                                "duplicate_version",
                                f"Version {version} <= latest version {latest['version']}",
                            )
                        if version != latest["version"] + 1:
                            raise LogRejectError(
                                409,
                                "version_gap",
                                f"Expected version {latest['version'] + 1}, got {version}",
                            )
                        if prev_version != latest["version"]:
                            raise LogRejectError(
                                400,
                                "bad_prev_version",
                                f"Expected prev_version {latest['version']}, got {prev_version}",
                            )
                        if kind == "issue":
                            raise LogRejectError(409, "duplicate_version", f"Ref {ref!r} already has an 'issue' entry")

            logged_entry = append_log_time(raw, clock=self.clock)
            leaf_hash = hash_log_entry(logged_entry)

            try:
                idx = self._tree.append_leaf_hash(leaf_hash)
                entry_row = LogEntryRow(
                    idx=idx,
                    entry_json=canonical_str(logged_entry),
                    leaf_hash=leaf_hash.hex(),
                )
                session.add(entry_row)

                if is_key_event:
                    assert supplied_pubkey_hex is not None
                    if kind == "key_enroll":
                        session.add(
                            EnrolledKeyRow(
                                key_id=target_kid,
                                dept=logged_entry["dept"],
                                public_key_hex=supplied_pubkey_hex,
                                status="active",
                                enrolled_index=idx,
                                revoked_index=None,
                                compromised_from_index=None,
                                enrolled_at=logged_entry["log_time"],
                            )
                        )
                    else:
                        krow = session.get(EnrolledKeyRow, target_kid)
                        assert krow is not None
                        krow.status = "revoked"
                        krow.revoked_index = idx
                        krow.compromised_from_index = logged_entry.get("compromised_from_index")

                cp_dict: dict[str, Any]
                if (idx + 1) % self.settings.checkpoint_every == 0:
                    cp_dict = create_checkpoint(
                        log=self.settings.log_id,
                        size=self._tree.size,
                        root=self._tree.root().hex(),
                        private_key=self._log_priv,
                        clock=self.clock,
                    )
                    session.add(
                        CheckpointRow(
                            size=cp_dict["size"],
                            root=cp_dict["root"],
                            time=cp_dict["time"],
                            sig_json=json.dumps(cp_dict),
                        )
                    )
                else:
                    latest_cp = session.execute(
                        select(CheckpointRow).order_by(CheckpointRow.id.desc()).limit(1)
                    ).scalar_one_or_none()
                    if latest_cp is not None:
                        cp_dict = json.loads(latest_cp.sig_json)
                    else:
                        cp_dict = create_checkpoint(
                            log=self.settings.log_id,
                            size=self._tree.size,
                            root=self._tree.root().hex(),
                            private_key=self._log_priv,
                            clock=self.clock,
                        )
                        session.add(
                            CheckpointRow(
                                size=cp_dict["size"],
                                root=cp_dict["root"],
                                time=cp_dict["time"],
                                sig_json=json.dumps(cp_dict),
                            )
                        )

                session.commit()
            except Exception:
                session.rollback()
                self._rebuild_and_verify(session)
                raise

            self._refs.setdefault(ref, []).append(logged_entry)
            if is_key_event:
                self._keys = keys_copy
            return {
                "index": idx,
                "leaf_hash": leaf_hash.hex(),
                "entry": logged_entry,
                "checkpoint": cp_dict,
            }

    def set_one_shot_fork(self, fork_cp: dict[str, Any]) -> None:
        """Demo-only: serve fork_cp on the next get_latest_checkpoint() call."""
        with self._lock:
            self._one_shot_fork_cp = fork_cp

    def get_latest_checkpoint(self) -> dict[str, Any]:
        with self._lock:
            if self._one_shot_fork_cp is not None:
                cp = self._one_shot_fork_cp
                self._one_shot_fork_cp = None
                return cp
        with self.session_factory() as session:
            row = session.execute(
                select(CheckpointRow).order_by(CheckpointRow.id.desc()).limit(1)
            ).scalar_one_or_none()
            if row is not None:
                return json.loads(row.sig_json)
            return create_checkpoint(
                log=self.settings.log_id,
                size=0,
                root=self._tree.root(0).hex(),
                private_key=self._log_priv,
                clock=self.clock,
            )

    def get_checkpoints(self, limit: int = 20) -> list[dict[str, Any]]:
        with self.session_factory() as session:
            rows = (
                session.execute(select(CheckpointRow).order_by(CheckpointRow.id.desc()).limit(limit))
                .scalars()
                .all()
            )
            return [json.loads(r.sig_json) for r in rows]

    def get_entry(self, index: int) -> dict[str, Any] | None:
        with self.session_factory() as session:
            row = session.get(LogEntryRow, index)
            if row is None:
                return None
            return {"index": row.idx, "leaf_hash": row.leaf_hash, "entry": json.loads(row.entry_json)}

    def get_entries(self, start: int = 0, end: int | None = None) -> list[dict[str, Any]]:
        with self.session_factory() as session:
            stmt = select(LogEntryRow).where(LogEntryRow.idx >= start).order_by(LogEntryRow.idx.asc())
            if end is not None:
                stmt = stmt.where(LogEntryRow.idx <= end)
            rows = session.execute(stmt).scalars().all()
            return [{"index": r.idx, "leaf_hash": r.leaf_hash, "entry": json.loads(r.entry_json)} for r in rows]

    def get_inclusion_proof(self, index: int, tree_size: int | None = None) -> dict[str, Any]:
        with self._lock:
            n = self._tree.size if tree_size is None else tree_size
            proof = self._tree.inclusion_proof(index, n)
            return {
                "index": index,
                "tree_size": n,
                "root": self._tree.root(n).hex(),
                "proof": [p.hex() for p in proof],
            }

    def get_consistency_proof(self, first: int, second: int) -> dict[str, Any]:
        with self._lock:
            proof = self._tree.consistency_proof(first, second)
            return {
                "first": first,
                "second": second,
                "first_root": self._tree.root(first).hex(),
                "second_root": self._tree.root(second).hex(),
                "proof": [p.hex() for p in proof],
            }

    def get_ref_history(self, ref: str) -> list[dict[str, Any]]:
        with self._lock:
            return list(self._refs.get(ref, []))
