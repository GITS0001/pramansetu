"""Core Witness co-signing and equivocation-detection logic (imports only pramansetu_core)."""

from __future__ import annotations

import json
import os
import threading
from pathlib import Path
from typing import Any

import httpx
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.checkpoint import create_cosignature, verify_checkpoint
from pramansetu_core.crypto import generate_keypair, parse_lowercase_hex
from pramansetu_core.entries import utc_now_iso
from pramansetu_core.merkle import verify_consistency

from services.witness.config import ClockFn, WitnessSettings
from services.witness.models import WitnessCheckpointRow, WitnessEvidenceRow


def _load_or_create_witness_keypair(keys_dir: str, witness_id: str) -> tuple[bytes, bytes]:
    key_dir = Path(keys_dir)
    key_dir.mkdir(parents=True, exist_ok=True)
    priv_path = key_dir / f"witness_{witness_id}.key"
    pub_path = key_dir / f"witness_{witness_id}.pub"
    pubkeys_dir = os.environ.get("PUBKEYS_DIR", "").strip()

    if priv_path.exists() and pub_path.exists():
        priv = parse_lowercase_hex(
            priv_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name="witness_priv"
        )
        pub = parse_lowercase_hex(
            pub_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name="witness_pub"
        )
    else:
        priv, pub = generate_keypair()
        priv_path.write_text(priv.hex() + "\n", encoding="utf-8")
        os.chmod(priv_path, 0o600)
        pub_path.write_text(pub.hex() + "\n", encoding="utf-8")

    if pubkeys_dir:
        pdir = Path(pubkeys_dir)
        pdir.mkdir(parents=True, exist_ok=True)
        (pdir / f"witness_{witness_id}.pub").write_text(pub.hex() + "\n", encoding="utf-8")
    return priv, pub


class WitnessService:
    """Independent checkpoint co-signing witness."""

    def __init__(
        self,
        settings: WitnessSettings,
        session_factory: sessionmaker[Session],
        *,
        log_client: httpx.Client | None = None,
        clock: ClockFn | None = None,
    ) -> None:
        self.settings = settings
        self.session_factory = session_factory
        self.clock = clock
        self._lock = threading.Lock()
        self.pinned_log_pub_hex = settings.log_pubkey_hex
        self.pinned_log_pub = parse_lowercase_hex(
            settings.log_pubkey_hex, expected_bytes=32, name="LOG_PUBKEY_HEX"
        )
        self._priv, self.pub = _load_or_create_witness_keypair(settings.keys_dir, settings.witness_id)
        self._owns_client = log_client is None
        self.log_client = log_client or httpx.Client(base_url=settings.log_url, timeout=10.0)

    def close(self) -> None:
        if self._owns_client:
            self.log_client.close()

    def _now(self) -> str:
        return utc_now_iso(clock=self.clock)

    def poll_and_cosign(self) -> dict[str, Any]:
        """Fetch latest log checkpoint, verify signature + consistency, and cosign if valid."""
        with self._lock, self.session_factory() as session:
            cp_resp = self.log_client.get("/log/checkpoint")
            cp_resp.raise_for_status()
            latest_cp = cp_resp.json()

            if not verify_checkpoint(latest_cp, self.pinned_log_pub):
                session.add(
                    WitnessEvidenceRow(
                        kind="BAD_CHECKPOINT_SIG",
                        details_json=json.dumps({"observed_checkpoint": latest_cp}),
                        observed_at=self._now(),
                    )
                )
                session.commit()
                return {"cosigned": False, "reason": "BAD_CHECKPOINT_SIG", "checkpoint": latest_cp}

            prev_row = session.execute(
                select(WitnessCheckpointRow).order_by(WitnessCheckpointRow.id.desc()).limit(1)
            ).scalar_one_or_none()

            if prev_row is not None:
                prev_cp = json.loads(prev_row.checkpoint_json)
                if latest_cp["size"] == prev_cp["size"] and latest_cp["root"] == prev_cp["root"]:
                    return {
                        "cosigned": True,
                        "unchanged": True,
                        "checkpoint": prev_cp,
                        "cosignature": json.loads(prev_row.cosig_json),
                    }
                if latest_cp["size"] < prev_cp["size"]:
                    session.add(
                        WitnessEvidenceRow(
                            kind="LOG_SHRANK",
                            details_json=json.dumps(
                                {"previous_checkpoint": prev_cp, "observed_checkpoint": latest_cp}
                            ),
                            observed_at=self._now(),
                        )
                    )
                    session.commit()
                    return {"cosigned": False, "reason": "LOG_SHRANK", "checkpoint": latest_cp}

                if latest_cp["size"] == prev_cp["size"] and latest_cp["root"] != prev_cp["root"]:
                    session.add(
                        WitnessEvidenceRow(
                            kind="SPLIT_VIEW",
                            details_json=json.dumps(
                                {"previous_checkpoint": prev_cp, "observed_checkpoint": latest_cp}
                            ),
                            observed_at=self._now(),
                        )
                    )
                    session.commit()
                    return {"cosigned": False, "reason": "SPLIT_VIEW", "checkpoint": latest_cp}

                if prev_cp["size"] > 0:
                    con_resp = self.log_client.get(
                        "/log/proof/consistency",
                        params={"first": prev_cp["size"], "second": latest_cp["size"]},
                    )
                    con_ok = False
                    proof_hex: list[str] = []
                    if con_resp.status_code == 200:
                        proof_hex = con_resp.json().get("proof", [])
                        try:
                            con_ok = verify_consistency(
                                prev_cp["size"],
                                latest_cp["size"],
                                bytes.fromhex(prev_cp["root"]),
                                bytes.fromhex(latest_cp["root"]),
                                [bytes.fromhex(p) for p in proof_hex],
                            )
                        except ValueError:
                            con_ok = False
                    if not con_ok:
                        session.add(
                            WitnessEvidenceRow(
                                kind="CONSISTENCY_FAIL",
                                details_json=json.dumps(
                                    {
                                        "previous_checkpoint": prev_cp,
                                        "observed_checkpoint": latest_cp,
                                        "consistency_proof": proof_hex,
                                    }
                                ),
                                observed_at=self._now(),
                            )
                        )
                        session.commit()
                        return {"cosigned": False, "reason": "CONSISTENCY_FAIL", "checkpoint": latest_cp}

            cosig = create_cosignature(self.settings.witness_id, latest_cp, self._priv)
            session.add(
                WitnessCheckpointRow(
                    size=latest_cp["size"],
                    root=latest_cp["root"],
                    time=latest_cp["time"],
                    checkpoint_json=json.dumps(latest_cp),
                    cosig_json=json.dumps(cosig),
                    observed_at=self._now(),
                )
            )
            session.commit()
            return {"cosigned": True, "unchanged": False, "checkpoint": latest_cp, "cosignature": cosig}

    def get_latest_cosigned(self) -> dict[str, Any] | None:
        with self.session_factory() as session:
            row = session.execute(
                select(WitnessCheckpointRow).order_by(WitnessCheckpointRow.id.desc()).limit(1)
            ).scalar_one_or_none()
            if row is None:
                return None
            return {
                "witness_id": self.settings.witness_id,
                "checkpoint": json.loads(row.checkpoint_json),
                "cosignature": json.loads(row.cosig_json),
                "observed_at": row.observed_at,
            }

    def get_history(self, limit: int = 50) -> list[dict[str, Any]]:
        with self.session_factory() as session:
            rows = (
                session.execute(
                    select(WitnessCheckpointRow).order_by(WitnessCheckpointRow.id.desc()).limit(limit)
                )
                .scalars()
                .all()
            )
            return [
                {
                    "id": r.id,
                    "size": r.size,
                    "root": r.root,
                    "time": r.time,
                    "checkpoint": json.loads(r.checkpoint_json),
                    "cosignature": json.loads(r.cosig_json),
                    "observed_at": r.observed_at,
                }
                for r in rows
            ]

    def get_evidence(self) -> list[dict[str, Any]]:
        with self.session_factory() as session:
            rows = (
                session.execute(select(WitnessEvidenceRow).order_by(WitnessEvidenceRow.id.desc()))
                .scalars()
                .all()
            )
            return [
                {
                    "id": r.id,
                    "kind": r.kind,
                    "details": json.loads(r.details_json),
                    "observed_at": r.observed_at,
                }
                for r in rows
            ]

    def reset_state(self) -> dict[str, Any]:
        """Demo-only: clear stored witness checkpoints and evidence while keeping the keypair."""
        with self._lock, self.session_factory() as session:
            session.execute(delete(WitnessCheckpointRow))
            session.execute(delete(WitnessEvidenceRow))
            session.commit()
        return {"status": "reset", "witness_id": self.settings.witness_id}
