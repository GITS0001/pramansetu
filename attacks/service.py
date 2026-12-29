"""Privileged demo-only insider attack simulator and reset service."""

from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import httpx
from sqlalchemy import delete, select
from sqlalchemy.orm import sessionmaker

from pramansetu_core.canonical import canonical_str
from pramansetu_core.checkpoint import create_checkpoint
from pramansetu_core.crypto import compute_commitment, generate_keypair, generate_salt, parse_lowercase_hex, sha256_hex
from pramansetu_core.entries import append_log_time, build_entry, hash_log_entry
from pramansetu_core.merkle import MerkleTree

from attacks.config import AttackSettings
from scripts.seed_data import GENERATORS
from services.departments.db import create_dept_engine, init_dept_db
from services.departments.models import DepartmentRecordRow
from services.log.db import create_log_engine, init_log_db
from services.log.models import CheckpointRow, EnrolledKeyRow, LogEntryRow
from services.monitor.db import create_monitor_engine, init_monitor_db
from services.monitor.models import (
    AlertRow,
    AuditObservationRow,
    MonitorCheckpointRow,
    MonitorEntryRow,
    PollRunRow,
)

ATTACK_CATALOG = [
    {
        "id": "tamper",
        "endpoint": "POST /attacks/tamper",
        "description": "Directly edit record_json in department DB without logging a correction.",
        "expected_alert_kinds": ["RECORD_TAMPERED"],
    },
    {
        "id": "delete",
        "endpoint": "POST /attacks/delete",
        "description": "Delete record rows directly from department DB.",
        "expected_alert_kinds": ["RECORD_DELETED"],
    },
    {
        "id": "rollback",
        "endpoint": "POST /attacks/rollback",
        "description": "Revert a corrected record in department DB back to its previous version.",
        "expected_alert_kinds": ["RECORD_TAMPERED"],
    },
    {
        "id": "backdate",
        "endpoint": "POST /attacks/backdate",
        "description": "Issue a record with claimed_date 30 days in the past via DEMO_MODE override.",
        "expected_alert_kinds": ["BACKDATED"],
    },
    {
        "id": "log-rewrite",
        "endpoint": "POST /attacks/log-rewrite",
        "description": "Colluding log operator modifies a historical entry and appends a new signed checkpoint.",
        "expected_alert_kinds": ["CONSISTENCY_FAIL", "LOG_ENTRY_CHANGED"],
    },
    {
        "id": "log-shrink",
        "endpoint": "POST /attacks/log-shrink",
        "description": "Colluding log operator deletes trailing log entries and checkpoints.",
        "expected_alert_kinds": ["LOG_SHRANK"],
    },
    {
        "id": "split-view",
        "endpoint": "POST /attacks/split-view",
        "description": "Fabricate a second validly signed checkpoint of the same size with a different root.",
        "expected_alert_kinds": ["SPLIT_VIEW"],
    },
    {
        "id": "forge-issuer-blocked",
        "endpoint": "POST /attacks/forge-issuer",
        "description": "Post an entry signed by an unenrolled key to /log/append (blocked at the log).",
        "expected_alert_kinds": [],
    },
    {
        "id": "forge-issuer-colluding",
        "endpoint": "POST /attacks/forge-issuer",
        "description": "Colluding log operator inserts an entry signed by an unenrolled key directly in log DB.",
        "expected_alert_kinds": ["BAD_ISSUER_SIGNATURE"],
    },
    {
        "id": "compromised-key",
        "endpoint": "POST /attacks/compromised-key",
        "description": "Steal a department key: pre-revocation forgery is accepted (honest limitation), registrar revokes with compromised_from_index (suspect_window), post-revocation forgery is rejected, and colluding-log forgery raises BAD_ISSUER_SIGNATURE.",
        "expected_alert_kinds": ["BAD_ISSUER_SIGNATURE"],
    },
]


class AttackService:
    """Deliberately privileged insider simulator for demo and evaluation only."""

    def __init__(
        self,
        settings: AttackSettings,
        *,
        log_client: httpx.Client | None = None,
        dept_client: httpx.Client | None = None,
        monitor_client: httpx.Client | None = None,
        witness_clients: dict[str, httpx.Client] | None = None,
    ) -> None:
        self.settings = settings
        self.log_sf: sessionmaker = init_log_db(create_log_engine(settings.log_database_url))
        self.dept_sf: sessionmaker = init_dept_db(create_dept_engine(settings.dept_database_url))
        self.mon_sf: sessionmaker = init_monitor_db(create_monitor_engine(settings.monitor_database_url))
        self._owns_clients = log_client is None
        self._owns_witness_clients = witness_clients is None
        self.log_client = log_client or httpx.Client(base_url=settings.log_url, timeout=10.0)
        self.dept_client = dept_client or httpx.Client(base_url=settings.dept_url, timeout=10.0)
        self.monitor_client = monitor_client or httpx.Client(base_url=settings.monitor_url, timeout=10.0)
        self.witness_clients: dict[str, httpx.Client] = (
            dict(witness_clients)
            if witness_clients is not None
            else {wid: httpx.Client(base_url=url, timeout=5.0) for wid, url in settings.witness_urls.items()}
        )

    def close(self) -> None:
        if self._owns_clients:
            self.log_client.close()
            self.dept_client.close()
            self.monitor_client.close()
        if self._owns_witness_clients:
            for c in self.witness_clients.values():
                c.close()

    def _demo_headers(self) -> dict[str, str]:
        return {"Authorization": f"Bearer {self.settings.demo_token}"}

    def _load_log_priv(self) -> bytes:
        priv_path = Path(self.settings.keys_dir) / "log_ed25519.key"
        return parse_lowercase_hex(priv_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name="log_priv")

    def _dept_keys_path(self) -> Path:
        return Path(self.settings.dept_keys_dir) if self.settings.dept_keys_dir else Path(self.settings.keys_dir)

    def tamper_record(self, dept: str, ref: str) -> dict[str, Any]:
        with self.dept_sf() as session:
            row = session.execute(
                select(DepartmentRecordRow)
                .where(DepartmentRecordRow.dept == dept, DepartmentRecordRow.ref == ref)
                .order_by(DepartmentRecordRow.version.desc())
                .limit(1)
            ).scalar_one_or_none()
            if row is None:
                raise ValueError(f"Record {ref!r} not found in {dept!r}")
            rec = json.loads(row.record_json)
            rec["tampered_by_insider"] = True
            row.record_json = canonical_str(rec)
            session.commit()
        return {
            "attack": "tamper",
            "action_performed": f"Modified record_json directly in dept_db for {dept}/{ref}",
            "affected": {"dept": dept, "ref": ref},
            "expected_alert_kinds": ["RECORD_TAMPERED"],
            "notes": "Department DB modified without logging a correction.",
        }

    def delete_record(self, dept: str, ref: str) -> dict[str, Any]:
        with self.dept_sf() as session:
            res = session.execute(
                delete(DepartmentRecordRow).where(
                    DepartmentRecordRow.dept == dept,
                    DepartmentRecordRow.ref == ref,
                )
            )
            session.commit()
            if res.rowcount == 0:
                raise ValueError(f"Record {ref!r} not found in {dept!r}")
        return {
            "attack": "delete",
            "action_performed": f"Deleted {res.rowcount} row(s) from dept_db for {dept}/{ref}",
            "affected": {"dept": dept, "ref": ref, "deleted_rows": res.rowcount},
            "expected_alert_kinds": ["RECORD_DELETED"],
            "notes": "Record removed from department DB while still present in the Trust Log.",
        }

    def rollback_record(self, dept: str, ref: str) -> dict[str, Any]:
        with self.dept_sf() as session:
            rows = session.execute(
                select(DepartmentRecordRow)
                .where(DepartmentRecordRow.dept == dept, DepartmentRecordRow.ref == ref)
                .order_by(DepartmentRecordRow.version.desc())
            ).scalars().all()
            if len(rows) < 2:
                raise ValueError(f"Record {ref!r} needs at least 2 versions to roll back")
            latest, prev = rows[0], rows[1]
            session.delete(latest)
            prev.status = "active"
            session.commit()
        return {
            "attack": "rollback",
            "action_performed": f"Reverted {dept}/{ref} from v{latest.version} back to v{prev.version} in dept_db",
            "affected": {"dept": dept, "ref": ref, "from_version": latest.version, "to_version": prev.version},
            "expected_alert_kinds": ["RECORD_TAMPERED"],
            "notes": "Department DB reverted to older version while Trust Log has newer version.",
        }

    def backdate_record(self, dept: str) -> dict[str, Any]:
        past_date = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%d")
        rec = GENERATORS[dept](99)
        resp = self.dept_client.post(
            f"/departments/{dept}/records",
            params={"claimed_date": past_date},
            json=rec,
            headers=self._demo_headers(),
        )
        resp.raise_for_status()
        pkg = resp.json()
        return {
            "attack": "backdate",
            "action_performed": f"Issued {dept} record with claimed_date={past_date}",
            "affected": {"dept": dept, "ref": pkg["entry"]["ref"], "claimed_date": past_date},
            "expected_alert_kinds": ["BACKDATED"],
            "notes": "claimed_date is 30 days earlier than log_time.",
        }

    def log_rewrite(self, index: int) -> dict[str, Any]:
        with self.log_sf() as session:
            row = session.get(LogEntryRow, index)
            if row is None:
                raise ValueError(f"Log entry at index {index} not found")
            entry = json.loads(row.entry_json)
            entry["claimed_date"] = "1999-01-01"
            row.entry_json = canonical_str(entry)
            row.leaf_hash = hash_log_entry(entry).hex()
            session.commit()

        reload_resp = self.log_client.post("/demo/reload", headers=self._demo_headers())
        reload_resp.raise_for_status()

        # Reset demo witnesses so old pre-reset checkpoints do not trigger SPLIT_VIEW on next poll
        witnesses_reset: list[str] = []
        for wid, wclient in self.witness_clients.items():
            w_reset = wclient.post("/demo/reset", headers=self._demo_headers())
            w_reset.raise_for_status()
            witnesses_reset.append(wid)

        # Issue one benign record so size grows and a fresh self-consistent checkpoint is signed
        benign_dept = "land" if entry.get("dept") == "revenue" else "revenue"
        benign_resp = self.dept_client.post(f"/departments/{benign_dept}/records", json=GENERATORS[benign_dept](88))
        benign_resp.raise_for_status()
        return {
            "attack": "log-rewrite",
            "action_performed": f"Rewrote log entry at index {index}, reloaded log, and appended 1 benign entry",
            "affected": {"index": index, "ref": entry["ref"]},
            "expected_alert_kinds": ["CONSISTENCY_FAIL", "LOG_ENTRY_CHANGED"],
            "notes": "Colluding log operator rewrote history and signed a new self-consistent checkpoint.",
        }

    def log_shrink(self, count: int = 1) -> dict[str, Any]:
        with self.log_sf() as session:
            rows = session.execute(select(LogEntryRow).order_by(LogEntryRow.idx.desc())).scalars().all()
            if len(rows) <= count:
                raise ValueError("Cannot shrink log below 1 entry")
            new_size = len(rows) - count
            for r in rows[:count]:
                session.delete(r)
            cps = session.execute(
                select(CheckpointRow).where(CheckpointRow.size > new_size)
            ).scalars().all()
            for cp in cps:
                session.delete(cp)
            session.commit()

        reload_resp = self.log_client.post("/demo/reload", headers=self._demo_headers())
        reload_resp.raise_for_status()

        # Reset demo witnesses so old pre-reset checkpoints do not trigger SPLIT_VIEW on next poll
        witnesses_reset: list[str] = []
        for wid, wclient in self.witness_clients.items():
            w_reset = wclient.post("/demo/reset", headers=self._demo_headers())
            w_reset.raise_for_status()
            witnesses_reset.append(wid)
        return {
            "attack": "log-shrink",
            "action_performed": f"Deleted last {count} log entries and checkpoints > size {new_size}",
            "affected": {"deleted_count": count, "new_size": new_size},
            "expected_alert_kinds": ["LOG_SHRANK"],
            "notes": "Log size decreased below monitor's previously observed trusted checkpoint.",
        }

    def split_view(self, mode: str | None = None) -> dict[str, Any]:
        """Run the split-view attack.

        mode="direct": sign a second head and submit both to /monitor/heads/compare.
        mode="witness": serve a forked head to the first witness only (requires witnesses).
        mode=None: witness-based when witnesses are configured, else direct.
        """
        witness_available = bool(self.witness_clients and self.settings.witness_token)
        if mode not in (None, "direct", "witness"):
            raise ValueError(f"Unknown split-view mode: {mode!r}")
        if mode == "witness" and not witness_available:
            raise ValueError("split-view mode 'witness' requires witness clients and WITNESS_TOKEN")
        use_witness = witness_available and mode != "direct"

        cp_resp = self.log_client.get("/log/checkpoint")
        cp_resp.raise_for_status()
        head_a = cp_resp.json()

        log_priv = self._load_log_priv()
        fake_root = sha256_hex(b"split-view-equivocation-alt-root")
        head_b = create_checkpoint(
            log=head_a["log"],
            size=head_a["size"],
            root=fake_root,
            private_key=log_priv,
            time=head_a["time"],
        )

        if use_witness:
            w_hdr = {"Authorization": f"Bearer {self.settings.witness_token}"}
            for wc in self.witness_clients.values():
                wc.post("/witness/poll", headers=w_hdr).raise_for_status()
            self.log_client.post("/demo/serve-fork", json=head_b, headers=self._demo_headers()).raise_for_status()
            first_wid = sorted(self.witness_clients.keys())[0]
            w_res = self.witness_clients[first_wid].post("/witness/poll", headers=w_hdr)
            w_res.raise_for_status()
            return {
                "attack": "split-view",
                "action_performed": f"Served forked checkpoint at size {head_a['size']} to witness {first_wid}; witness refused and stored evidence",
                "affected": {"size": head_a["size"], "head_a_root": head_a["root"], "head_b_root": head_b["root"], "witness": first_wid},
                "expected_alert_kinds": ["SPLIT_VIEW"],
                "notes": "Both checkpoints carry valid Ed25519 signatures from the log key.",
            }

        cmp_resp = self.monitor_client.post(
            "/monitor/heads/compare",
            json={"head_a": head_a, "head_b": head_b},
        )
        cmp_resp.raise_for_status()
        return {
            "attack": "split-view",
            "action_performed": f"Signed conflicting checkpoint at size {head_a['size']} and submitted both to monitor",
            "affected": {"size": head_a["size"], "head_a_root": head_a["root"], "head_b_root": head_b["root"]},
            "expected_alert_kinds": ["SPLIT_VIEW"],
            "notes": "Both checkpoints carry valid Ed25519 signatures from the log key.",
        }

    def forge_issuer(self, mode: str) -> dict[str, Any]:
        rogue_priv, _ = generate_keypair()
        c = compute_commitment({"forged": True}, generate_salt())
        forged = build_entry(
            commitment=c,
            dept="revenue",
            key_id="rogue-unenrolled-key",
            ref=f"revenue-{os.urandom(6).hex()}",
            version=1,
            claimed_date=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            kind="issue",
            prev_version=None,
            private_key=rogue_priv,
        )
        if mode == "blocked":
            resp = self.log_client.post("/log/append", json=forged)
            return {
                "attack": "forge-issuer",
                "action_performed": f"Posted forged entry to /log/append; log responded HTTP {resp.status_code}",
                "affected": {"mode": "blocked", "status_code": resp.status_code},
                "expected_alert_kinds": [],
                "notes": "blocked at the log",
            }
        if mode == "colluding-log":
            logged = append_log_time(forged)
            leaf_hash = hash_log_entry(logged)
            with self.log_sf() as session:
                rows = session.execute(select(LogEntryRow).order_by(LogEntryRow.idx.asc())).scalars().all()
                idx = len(rows)
                leaves = [bytes.fromhex(r.leaf_hash) for r in rows] + [leaf_hash]
                tree = MerkleTree(leaves)
                session.add(
                    LogEntryRow(idx=idx, entry_json=canonical_str(logged), leaf_hash=leaf_hash.hex())
                )
                cp = create_checkpoint(
                    log="bharat-trust-log",
                    size=tree.size,
                    root=tree.root().hex(),
                    private_key=self._load_log_priv(),
                )
                session.add(
                    CheckpointRow(
                        size=cp["size"],
                        root=cp["root"],
                        time=cp["time"],
                        sig_json=json.dumps(cp),
                    )
                )
                session.commit()
            reload_resp = self.log_client.post("/demo/reload", headers=self._demo_headers())
            reload_resp.raise_for_status()
            return {
                "attack": "forge-issuer",
                "action_performed": f"Inserted forged entry directly at index {idx} in log_db and reloaded",
                "affected": {"mode": "colluding-log", "index": idx, "ref": logged["ref"]},
                "expected_alert_kinds": ["BAD_ISSUER_SIGNATURE"],
                "notes": "Colluding log accepted an entry signed by an unenrolled key.",
            }
        raise ValueError(f"Unknown forge-issuer mode: {mode!r}")

    def compromised_key(self, dept: str = "revenue") -> dict[str, Any]:
        """Demo-only compromised-key lifecycle scenario (steps a through e)."""
        from pramansetu_core.verify import verify_package
        from scripts.registrar import load_or_create_registrar_keypair, revoke_key

        dept_dir = self._dept_keys_path()
        stolen_priv = parse_lowercase_hex(
            (dept_dir / f"{dept}.key").read_text(encoding="utf-8").strip(), expected_bytes=32, name="stolen_priv"
        )
        stolen_pub = parse_lowercase_hex(
            (dept_dir / f"{dept}.pub").read_text(encoding="utf-8").strip(), expected_bytes=32, name="stolen_pub"
        )
        key_id = f"{dept}-key-1"

        # Find an existing legitimate record for dept (issued before compromise) if any
        existing_recs = self.dept_client.get(f"/departments/{dept}/records").json().get("records", [])
        earlier_ref = existing_recs[0]["ref"] if existing_recs else None

        # (a) Forged record before revocation -> ACCEPTED (honest documented limitation)
        pre_salt = generate_salt()
        pre_rec = {"record_type": "forged_pre_revocation", "dept": dept, "amount": 999999}
        pre_entry = build_entry(
            commitment=compute_commitment(pre_rec, pre_salt),
            dept=dept,
            key_id=key_id,
            ref=f"{dept}-{os.urandom(6).hex()}",
            version=1,
            claimed_date=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            kind="issue",
            prev_version=None,
            private_key=stolen_priv,
        )
        pre_resp = self.log_client.post("/log/append", json=pre_entry)
        accepted_before_revocation = pre_resp.status_code == 200
        pre_data = pre_resp.json()
        forged_pre_index = pre_data["index"]
        # Store the forged pre-revocation record in dept_db too (like a compromised insider),
        # so it is not flagged as RECORD_DELETED — it is legitimately logged until revoked.
        with self.dept_sf() as d_sess:
            d_sess.add(
                DepartmentRecordRow(
                    dept=dept,
                    ref=pre_data["entry"]["ref"],
                    version=1,
                    record_json=canonical_str(pre_rec),
                    salt_hex=pre_salt.hex(),
                    commitment=pre_data["entry"]["commitment"],
                    entry_json=canonical_str(pre_data["entry"]),
                    log_index=forged_pre_index,
                    status="active",
                    created_at=pre_data["entry"]["log_time"],
                )
            )
            d_sess.commit()

        # (b) Registrar revokes key_id with compromised_from_index = forged_pre_index
        reg_priv, _ = load_or_create_registrar_keypair(Path(self.settings.registrar_keys_dir))
        rev_res = revoke_key(
            self.log_client,
            registrar_key_id=self.settings.registrar_key_id,
            registrar_priv=reg_priv,
            dept=dept,
            target_key_id=key_id,
            target_pub=stolen_pub,
            compromised_from_index=forged_pre_index,
        )
        revoked_index = rev_res["index"]

        # (c) Verify earlier legitimate record (active) & window record (suspect_window)
        keys_data = self.log_client.get("/log/keys").json()
        cp_latest = self.log_client.get("/log/checkpoint").json()
        issuer_keys = {
            k["key_id"]: {
                "public_key_hex": k["public_key_hex"],
                "enrolled_index": k["enrolled_index"],
                "revoked_index": k["revoked_index"],
                "compromised_from_index": k["compromised_from_index"],
            }
            for k in keys_data["keys"]
        }

        earlier_status: str | None = None
        if earlier_ref is not None:
            earlier_pkg = self.dept_client.get(f"/departments/{dept}/records/{earlier_ref}/package").json()
            earlier_verdict = verify_package(
                earlier_pkg,
                trusted_log_pub=keys_data["log_pub"],
                trusted_issuer_keys=issuer_keys,
                bundle_checkpoint_size=cp_latest["size"],
            )
            earlier_status = earlier_verdict["key_status"] if earlier_verdict["valid"] else "failed"

        pre_proof = self.log_client.get(
            "/log/proof/inclusion", params={"index": forged_pre_index, "tree_size": cp_latest["size"]}
        ).json()["proof"]
        window_pkg = {
            "record": pre_rec,
            "salt": pre_salt.hex(),
            "entry": pre_data["entry"],
            "index": forged_pre_index,
            "proof": pre_proof,
            "checkpoint": cp_latest,
            "issuer_pub": stolen_pub.hex(),
            "log_pub": keys_data["log_pub"],
        }
        window_verdict = verify_package(
            window_pkg,
            trusted_log_pub=keys_data["log_pub"],
            trusted_issuer_keys=issuer_keys,
            bundle_checkpoint_size=cp_latest["size"],
        )
        suspect_window_flagged = window_verdict["valid"] and window_verdict["key_status"] == "suspect_window"

        # (d) New forgery after revocation -> REJECTED by the honest log
        post_entry = build_entry(
            commitment=compute_commitment({"forged_post": True}, generate_salt()),
            dept=dept,
            key_id=key_id,
            ref=f"{dept}-{os.urandom(6).hex()}",
            version=1,
            claimed_date=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            kind="issue",
            prev_version=None,
            private_key=stolen_priv,
        )
        post_resp = self.log_client.post("/log/append", json=post_entry)
        post_revocation_rejected = post_resp.status_code == 403

        # (e) Force post-revocation forgery into a colluding log DB + reload -> monitor alerts BAD_ISSUER_SIGNATURE
        logged_post = append_log_time(post_entry)
        leaf_hash = hash_log_entry(logged_post)
        with self.log_sf() as session:
            rows = session.execute(select(LogEntryRow).order_by(LogEntryRow.idx.asc())).scalars().all()
            forced_idx = len(rows)
            leaves = [bytes.fromhex(r.leaf_hash) for r in rows] + [leaf_hash]
            tree = MerkleTree(leaves)
            session.add(LogEntryRow(idx=forced_idx, entry_json=canonical_str(logged_post), leaf_hash=leaf_hash.hex()))
            cp = create_checkpoint(
                log="bharat-trust-log",
                size=tree.size,
                root=tree.root().hex(),
                private_key=self._load_log_priv(),
            )
            session.add(CheckpointRow(size=cp["size"], root=cp["root"], time=cp["time"], sig_json=json.dumps(cp)))
            session.commit()
        self.log_client.post("/demo/reload", headers=self._demo_headers()).raise_for_status()

        return {
            "attack": "compromised-key",
            "action_performed": (
                f"Stole {key_id}; pre-revocation forgery logged at {forged_pre_index}; revoked at {revoked_index} "
                f"with compromised_from_index={forged_pre_index}; post-revocation forgery rejected by log and then "
                f"forced at {forced_idx}."
            ),
            "affected": {
                "dept": dept,
                "key_id": key_id,
                "forged_pre_index": forged_pre_index,
                "revoked_index": revoked_index,
                "forced_post_index": forced_idx,
            },
            "outcomes": {
                "accepted_before_revocation": accepted_before_revocation,
                "earlier_record_status": earlier_status,
                "suspect_window_flagged": suspect_window_flagged,
                "post_revocation_rejected": post_revocation_rejected,
            },
            "expected_alert_kinds": ["BAD_ISSUER_SIGNATURE"],
            "notes": "Pre-revocation forgery is accepted until revoked (honest limitation); post-revocation colluding-log forgery triggers BAD_ISSUER_SIGNATURE ('signed after revocation').",
        }

    def compare_baseline(self, dept: str, ref: str) -> dict[str, Any]:
        """Compare what a naive system says vs what PramanSetu says for a record."""
        dept_resp = self.dept_client.get(f"/departments/{dept}/records/{ref}")
        naive_view: dict[str, Any]
        if dept_resp.status_code == 200:
            rec_data = dept_resp.json()
            naive_view = {"status": "valid", "record": rec_data["record"], "version": rec_data["version"]}
        else:
            naive_view = {"status": "not_found", "http_status": dept_resp.status_code}

        # PramanSetu view: check commitment in DB vs logged commitment + monitor alerts
        with self.dept_sf() as d_sess:
            d_row = d_sess.execute(
                select(DepartmentRecordRow)
                .where(DepartmentRecordRow.dept == dept, DepartmentRecordRow.ref == ref)
                .order_by(DepartmentRecordRow.version.desc())
                .limit(1)
            ).scalar_one_or_none()

        commitment_match = False
        if d_row is not None:
            computed = compute_commitment(json.loads(d_row.record_json), bytes.fromhex(d_row.salt_hex))
            commitment_match = computed == d_row.commitment

        alerts_resp = self.monitor_client.get("/monitor/alerts", params={"status": "open"})
        alerts_resp.raise_for_status()
        ref_alerts = [a for a in alerts_resp.json()["alerts"] if a.get("ref") == ref]

        return {
            "dept": dept,
            "ref": ref,
            "naive_system": naive_view,
            "pramansetu": {
                "commitment_match": commitment_match,
                "open_alerts": ref_alerts,
                "verdict": "tamper_detected" if (not commitment_match or ref_alerts) else "verified",
            },
        }

    def reset_demo(self, per_dept: int = 5) -> dict[str, Any]:
        """Wipe log, dept, and monitor DBs (keeping keys), re-enrol, reseed, and poll cleanly."""
        with self.log_sf() as s:
            s.execute(delete(LogEntryRow))
            s.execute(delete(CheckpointRow))
            s.execute(delete(EnrolledKeyRow))
            s.commit()

        with self.dept_sf() as s:
            s.execute(delete(DepartmentRecordRow))
            s.commit()

        with self.mon_sf() as s:
            s.execute(delete(AuditObservationRow))
            s.execute(delete(AlertRow))
            s.execute(delete(MonitorEntryRow))
            s.execute(delete(MonitorCheckpointRow))
            s.execute(delete(PollRunRow))
            s.commit()

        reload_resp = self.log_client.post("/demo/reload", headers=self._demo_headers())
        reload_resp.raise_for_status()

        # Reset demo witnesses so old pre-reset checkpoints do not trigger SPLIT_VIEW on next poll
        witnesses_reset: list[str] = []
        for wid, wclient in self.witness_clients.items():
            w_reset = wclient.post("/demo/reset", headers=self._demo_headers())
            w_reset.raise_for_status()
            witnesses_reset.append(wid)

        # Re-enrol department keys via registrar-signed key_enroll entries (indices 0, 1, 2)
        from scripts.registrar import enroll_key, load_or_create_registrar_keypair

        key_dir = self._dept_keys_path()
        reg_priv, _ = load_or_create_registrar_keypair(Path(self.settings.registrar_keys_dir))
        for dept in ("revenue", "land", "rti"):
            pub_bytes = parse_lowercase_hex(
                (key_dir / f"{dept}.pub").read_text(encoding="utf-8").strip(), expected_bytes=32
            )
            enroll_key(
                self.log_client,
                registrar_key_id=self.settings.registrar_key_id,
                registrar_priv=reg_priv,
                dept=dept,
                target_key_id=f"{dept}-key-1",
                target_pub=pub_bytes,
            )

        # Reseed 3 x per_dept synthetic records
        seeded = 0
        for dept, gen in GENERATORS.items():
            for i in range(1, per_dept + 1):
                r = self.dept_client.post(f"/departments/{dept}/records", json=gen(i))
                r.raise_for_status()
                seeded += 1

        # Have witnesses co-sign the freshly seeded checkpoint before the monitor polls
        if self.settings.witness_token:
            w_headers = {"Authorization": f"Bearer {self.settings.witness_token}"}
            for wclient in self.witness_clients.values():
                wp = wclient.post("/witness/poll", headers=w_headers)
                wp.raise_for_status()

        poll_resp = self.monitor_client.post(
            "/monitor/poll",
            headers={"Authorization": f"Bearer {self.settings.monitor_token}"},
        )
        poll_resp.raise_for_status()
        poll_data = poll_resp.json()

        # Regenerate web/public/trust.json if web/public exists
        web_public = Path(__file__).resolve().parents[1] / "web" / "public"
        if web_public.is_dir():
            keys_resp = self.log_client.get("/log/keys")
            cp_resp = self.log_client.get("/log/checkpoint")
            if keys_resp.status_code == 200 and cp_resp.status_code == 200:
                kdata = keys_resp.json()
                cp_data = cp_resp.json()
                log_pub_hex = kdata["log_pub"]
                bundle = {
                    "log_pub": log_pub_hex,
                    "log_pub_fingerprint": sha256_hex(bytes.fromhex(log_pub_hex))[:16],
                    "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "bundle_checkpoint_size": cp_data.get("size", 0),
                    "issuer_keys": {
                        k["key_id"]: {
                            "public_key_hex": k["public_key_hex"],
                            "enrolled_index": k["enrolled_index"],
                            "revoked_index": k.get("revoked_index"),
                            "compromised_from_index": k.get("compromised_from_index"),
                        }
                        for k in kdata.get("keys", [])
                        if "enrolled_index" in k
                    },
                    "issuer_pubs": {
                        k["key_id"]: k["public_key_hex"]
                        for k in kdata.get("keys", [])
                        if k.get("status") == "active"
                    },
                    "checkpoint": cp_data,
                }
                (web_public / "trust.json").write_text(json.dumps(bundle, indent=2) + "\n", encoding="utf-8")

        return {
            "reset": True,
            "seeded_records": seeded,
            "witnesses_reset": witnesses_reset,
            "poll_alerts_raised": poll_data["alerts_raised"],
        }
