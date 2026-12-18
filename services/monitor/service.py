"""Independent Monitor service: 7-step verification, evidence store, and alerting."""

from __future__ import annotations

import json
import threading
from datetime import datetime
from typing import Any

import httpx
from sqlalchemy import func, select
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.canonical import canonical_str
from pramansetu_core.checkpoint import verify_checkpoint, verify_cosignature
from pramansetu_core.crypto import compute_commitment, parse_lowercase_hex, sha256_hex
from pramansetu_core.entries import RECORD_CHAIN_KINDS, hash_log_entry, utc_now_iso, verify_entry_signature
from pramansetu_core.keys import (
    KEY_EVENT_KINDS,
    check_department_entry,
    derive_key_history,
    verify_published_keys,
)
from pramansetu_core.merkle import MerkleTree, verify_consistency
from pramansetu_core.verify import verify_package

from services.monitor.config import ClockFn, MonitorSettings
from services.monitor.models import (
    AlertRow,
    AuditObservationRow,
    MonitorCheckpointRow,
    MonitorEntryRow,
    PollRunRow,
)

SEVERITY_BY_KIND = {
    "BAD_CHECKPOINT_SIG": "critical",
    "LOG_SHRANK": "critical",
    "SPLIT_VIEW": "critical",
    "CONSISTENCY_FAIL": "critical",
    "ROOT_MISMATCH": "critical",
    "LOG_ENTRY_CHANGED": "critical",
    "BAD_ISSUER_SIGNATURE": "high",
    "BACKDATED": "high",
    "RECORD_DELETED": "high",
    "RECORD_TAMPERED": "critical",
}


class MonitorService:
    """Independent auditor that treats log and department responses as untrusted."""

    def __init__(
        self,
        settings: MonitorSettings,
        session_factory: sessionmaker[Session],
        *,
        log_client: httpx.Client | None = None,
        dept_client: httpx.Client | None = None,
        witness_clients: dict[str, httpx.Client] | None = None,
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
        self.pinned_registrar_pub: bytes | None = (
            parse_lowercase_hex(settings.registrar_pubkey_hex, expected_bytes=32, name="REGISTRAR_PUBKEY_HEX")
            if settings.registrar_pubkey_hex
            else None
        )
        self._owns_log_client = log_client is None
        self._owns_dept_client = dept_client is None
        self._owns_witness_clients = witness_clients is None
        self.log_client = log_client or httpx.Client(base_url=settings.log_url, timeout=10.0)
        self.dept_client = dept_client or httpx.Client(base_url=settings.dept_url, timeout=10.0)
        self.witness_clients: dict[str, httpx.Client] = (
            dict(witness_clients)
            if witness_clients is not None
            else {wid: httpx.Client(base_url=url, timeout=5.0) for wid, url in settings.witness_urls.items()}
        )
        self._witness_status: dict[str, str] = {}

    def close(self) -> None:
        if self._owns_log_client:
            self.log_client.close()
        if self._owns_dept_client:
            self.dept_client.close()
        if self._owns_witness_clients:
            for c in self.witness_clients.values():
                c.close()

    def _now(self) -> str:
        return utc_now_iso(clock=self.clock)

    def _raise_alert(
        self,
        session: Session,
        *,
        poll_id: int | None,
        kind: str,
        dept: str | None,
        ref: str | None,
        log_index: int | None,
        checkpoint_size: int | None,
        observed: str,
        expected_vs_observed: dict[str, Any],
        failed_check: str,
        relevant_checkpoint: dict[str, Any] | None,
        previous_trusted_checkpoint: dict[str, Any] | None,
        recommended_next_step: str,
        extra_details: dict[str, Any] | None = None,
        evidence_key: str,
    ) -> tuple[dict[str, Any], bool]:
        """Insert or update a deduplicated alert. Returns (alert_dict, is_new)."""
        dedupe_raw = f"{kind}|{dept or ''}|{ref or ''}|{log_index if log_index is not None else ''}|{evidence_key}"
        dedupe_key = sha256_hex(dedupe_raw.encode("utf-8"))
        now = self._now()

        details: dict[str, Any] = {
            "observed": observed,
            "expected_vs_observed": expected_vs_observed,
            "failed_check": failed_check,
            "relevant_checkpoint": relevant_checkpoint,
            "previous_trusted_checkpoint": previous_trusted_checkpoint,
            "recommended_next_step": recommended_next_step,
        }
        if extra_details:
            details.update(extra_details)

        existing = session.execute(
            select(AlertRow).where(AlertRow.dedupe_key == dedupe_key)
        ).scalar_one_or_none()
        if existing is not None:
            existing.last_seen = now
            if poll_id is not None:
                existing.poll_id = poll_id
            session.flush()
            return self._alert_to_dict(existing), False

        row = AlertRow(
            kind=kind,
            severity=SEVERITY_BY_KIND.get(kind, "high"),
            dept=dept,
            ref=ref,
            log_index=log_index,
            checkpoint_size=checkpoint_size,
            details_json=json.dumps(details),
            dedupe_key=dedupe_key,
            status="open",
            first_seen=now,
            last_seen=now,
            poll_id=poll_id,
        )
        session.add(row)
        session.flush()
        return self._alert_to_dict(row), True

    @staticmethod
    def _alert_to_dict(row: AlertRow) -> dict[str, Any]:
        return {
            "id": row.id,
            "kind": row.kind,
            "severity": row.severity,
            "dept": row.dept,
            "ref": row.ref,
            "log_index": row.log_index,
            "checkpoint_size": row.checkpoint_size,
            "details": json.loads(row.details_json),
            "dedupe_key": row.dedupe_key,
            "status": row.status,
            "first_seen": row.first_seen,
            "last_seen": row.last_seen,
            "poll_id": row.poll_id,
        }

    def _get_latest_trusted_cp(self, session: Session) -> MonitorCheckpointRow | None:
        return session.execute(
            select(MonitorCheckpointRow)
            .where(MonitorCheckpointRow.trusted.is_(True))
            .order_by(MonitorCheckpointRow.id.desc())
            .limit(1)
        ).scalar_one_or_none()

    def _fetch_entries_batched(self, start: int, end: int) -> list[dict[str, Any]]:
        if end < start:
            return []
        out: list[dict[str, Any]] = []
        batch = self.settings.entry_batch_size
        cur = start
        while cur <= end:
            batch_end = min(cur + batch - 1, end)
            resp = self.log_client.get("/log/entries", params={"start": cur, "end": batch_end})
            resp.raise_for_status()
            chunk = resp.json()
            out.extend(chunk)
            cur = batch_end + 1
        return out

    def _fetch_enrolled_keys(self) -> dict[str, dict[str, Any]]:
        resp = self.log_client.get("/log/keys")
        resp.raise_for_status()
        return {k["key_id"]: k for k in resp.json().get("keys", [])}

    def run_poll(self) -> dict[str, Any]:
        """Execute one full independent monitor poll."""
        with self._lock, self.session_factory() as session:
            started_at = self._now()
            poll_row = PollRunRow(
                started_at=started_at,
                finished_at=started_at,
                ok=True,
                new_entries=0,
                alerts_raised=0,
                error=None,
            )
            session.add(poll_row)
            session.flush()
            poll_id = poll_row.id

            new_alerts: list[dict[str, Any]] = []
            new_entries_count = 0

            def record_alert(**kw: Any) -> None:
                alert_dict, is_new = self._raise_alert(session, poll_id=poll_id, **kw)
                if is_new:
                    new_alerts.append(alert_dict)

            try:
                baseline_row = self._get_latest_trusted_cp(session)
                baseline_cp = json.loads(baseline_row.sig_json) if baseline_row else None

                # 1. Fetch latest checkpoint & verify signature with PINNED log pubkey
                cp_resp = self.log_client.get("/log/checkpoint")
                cp_resp.raise_for_status()
                latest_cp = cp_resp.json()

                sig_ok = verify_checkpoint(latest_cp, self.pinned_log_pub)
                if not sig_ok:
                    session.add(
                        MonitorCheckpointRow(
                            size=int(latest_cp.get("size", -1)),
                            root=str(latest_cp.get("root", ""))[:64],
                            time=str(latest_cp.get("time", ""))[:32],
                            sig_json=json.dumps(latest_cp),
                            trusted=False,
                            observed_at=self._now(),
                        )
                    )
                    record_alert(
                        kind="BAD_CHECKPOINT_SIG",
                        dept=None,
                        ref=None,
                        log_index=None,
                        checkpoint_size=latest_cp.get("size"),
                        observed="Served checkpoint failed Ed25519 signature verification against pinned log key",
                        expected_vs_observed={
                            "pinned_log_pub": self.pinned_log_pub_hex,
                            "checkpoint_sig": latest_cp.get("sig"),
                        },
                        failed_check="verify_checkpoint",
                        relevant_checkpoint=latest_cp,
                        previous_trusted_checkpoint=baseline_cp,
                        recommended_next_step="Halt trust in log responses and inspect log signing key/infrastructure.",
                        evidence_key=sha256_hex(json.dumps(latest_cp, sort_keys=True).encode()),
                    )
                    poll_row.finished_at = self._now()
                    poll_row.alerts_raised = len(new_alerts)
                    session.commit()
                    return {
                        "poll_id": poll_id,
                        "ok": True,
                        "new_entries": 0,
                        "alerts_raised": len(new_alerts),
                        "new_alerts": new_alerts,
                    }

                prefix_trusted = True
                can_check_entries = True
                enrolled_keys = self._fetch_enrolled_keys()

                # 2. Compare with trusted baseline
                if baseline_cp is not None:
                    if latest_cp["size"] < baseline_cp["size"]:
                        prefix_trusted = False
                        can_check_entries = False
                        record_alert(
                            kind="LOG_SHRANK",
                            dept=None,
                            ref=None,
                            log_index=None,
                            checkpoint_size=latest_cp["size"],
                            observed=f"Log size shrank from {baseline_cp['size']} to {latest_cp['size']}",
                            expected_vs_observed={
                                "expected_min_size": baseline_cp["size"],
                                "observed_size": latest_cp["size"],
                            },
                            failed_check="monotonic_tree_size",
                            relevant_checkpoint=latest_cp,
                            previous_trusted_checkpoint=baseline_cp,
                            recommended_next_step="Preserve monitor evidence and investigate log DB truncation.",
                            evidence_key=f"{baseline_cp['size']}->{latest_cp['size']}:{latest_cp['root']}",
                        )
                    elif latest_cp["size"] == baseline_cp["size"] and latest_cp["root"] != baseline_cp["root"]:
                        prefix_trusted = False
                        can_check_entries = False
                        record_alert(
                            kind="SPLIT_VIEW",
                            dept=None,
                            ref=None,
                            log_index=None,
                            checkpoint_size=latest_cp["size"],
                            observed=f"Equivocation: two validly signed roots at size {latest_cp['size']}",
                            expected_vs_observed={
                                "baseline_root": baseline_cp["root"],
                                "observed_root": latest_cp["root"],
                            },
                            failed_check="split_view_detection",
                            relevant_checkpoint=latest_cp,
                            previous_trusted_checkpoint=baseline_cp,
                            recommended_next_step="Escalate cryptographic equivocation proof; log operator signed conflicting heads.",
                            extra_details={"conflicting_heads": [baseline_cp, latest_cp]},
                            evidence_key=f"{latest_cp['size']}:{baseline_cp['root']}:{latest_cp['root']}",
                        )
                    elif latest_cp["size"] > baseline_cp["size"] and baseline_cp["size"] > 0:
                        con_resp = self.log_client.get(
                            "/log/proof/consistency",
                            params={"first": baseline_cp["size"], "second": latest_cp["size"]},
                        )
                        con_ok = False
                        con_proof_hex: list[str] = []
                        if con_resp.status_code == 200:
                            con_data = con_resp.json()
                            con_proof_hex = con_data.get("proof", [])
                            try:
                                proof_bytes = [bytes.fromhex(p) for p in con_proof_hex]
                                con_ok = verify_consistency(
                                    baseline_cp["size"],
                                    latest_cp["size"],
                                    bytes.fromhex(baseline_cp["root"]),
                                    bytes.fromhex(latest_cp["root"]),
                                    proof_bytes,
                                )
                            except ValueError:
                                con_ok = False
                        if not con_ok:
                            prefix_trusted = False
                            record_alert(
                                kind="CONSISTENCY_FAIL",
                                dept=None,
                                ref=None,
                                log_index=None,
                                checkpoint_size=latest_cp["size"],
                                observed=f"Consistency proof failed between size {baseline_cp['size']} and {latest_cp['size']}",
                                expected_vs_observed={
                                    "first_size": baseline_cp["size"],
                                    "first_root": baseline_cp["root"],
                                    "second_size": latest_cp["size"],
                                    "second_root": latest_cp["root"],
                                },
                                failed_check="verify_consistency",
                                relevant_checkpoint=latest_cp,
                                previous_trusted_checkpoint=baseline_cp,
                                recommended_next_step="Log history may have been rewritten; inspect mirrored entries.",
                                evidence_key=f"{baseline_cp['size']}:{baseline_cp['root']}->{latest_cp['size']}:{latest_cp['root']}",
                            )

                # 3 & 4. Fetch entries, verify root, and compare mirrored prefix
                mirrored_rows = {
                    r.idx: r
                    for r in session.execute(
                        select(MonitorEntryRow).order_by(MonitorEntryRow.idx.asc())
                    ).scalars().all()
                }
                served_entries: list[dict[str, Any]] = []
                served_hashes: list[bytes] = []

                if can_check_entries and latest_cp["size"] > 0:
                    raw_items = self._fetch_entries_batched(0, latest_cp["size"] - 1)
                    for item in raw_items:
                        entry = item["entry"]
                        served_entries.append(entry)
                        served_hashes.append(hash_log_entry(entry))

                    if len(served_entries) != latest_cp["size"]:
                        prefix_trusted = False
                        record_alert(
                            kind="ROOT_MISMATCH",
                            dept=None,
                            ref=None,
                            log_index=None,
                            checkpoint_size=latest_cp["size"],
                            observed=f"Expected {latest_cp['size']} entries, log served {len(served_entries)}",
                            expected_vs_observed={
                                "expected_count": latest_cp["size"],
                                "observed_count": len(served_entries),
                            },
                            failed_check="entry_count_matches_checkpoint",
                            relevant_checkpoint=latest_cp,
                            previous_trusted_checkpoint=baseline_cp,
                            recommended_next_step="Inspect log API for missing or truncated entries.",
                            evidence_key=f"count:{latest_cp['size']}:{len(served_entries)}:{latest_cp['root']}",
                        )
                    else:
                        rebuilt_root = MerkleTree(served_hashes).root().hex()
                        if rebuilt_root != latest_cp["root"]:
                            prefix_trusted = False
                            record_alert(
                                kind="ROOT_MISMATCH",
                                dept=None,
                                ref=None,
                                log_index=None,
                                checkpoint_size=latest_cp["size"],
                                observed="Recomputed Merkle root from served entries differs from signed checkpoint root",
                                expected_vs_observed={
                                    "signed_root": latest_cp["root"],
                                    "recomputed_root": rebuilt_root,
                                },
                                failed_check="recomputed_merkle_root",
                                relevant_checkpoint=latest_cp,
                                previous_trusted_checkpoint=baseline_cp,
                                recommended_next_step="Log is serving entries inconsistent with its signed checkpoint.",
                                evidence_key=f"root:{latest_cp['size']}:{latest_cp['root']}:{rebuilt_root}",
                            )

                    # 4. Compare already-mirrored prefix
                    for idx, m_row in mirrored_rows.items():
                        if idx < len(served_entries):
                            served_hash_hex = served_hashes[idx].hex()
                            served_canon = canonical_str(served_entries[idx])
                            if served_hash_hex != m_row.leaf_hash or served_canon != m_row.entry_json:
                                prefix_trusted = False
                                record_alert(
                                    kind="LOG_ENTRY_CHANGED",
                                    dept=served_entries[idx].get("dept"),
                                    ref=served_entries[idx].get("ref"),
                                    log_index=idx,
                                    checkpoint_size=latest_cp["size"],
                                    observed=f"Previously mirrored log entry at index {idx} changed",
                                    expected_vs_observed={
                                        "our_hash": m_row.leaf_hash,
                                        "served_hash": served_hash_hex,
                                    },
                                    failed_check="mirrored_entry_immutability",
                                    relevant_checkpoint=latest_cp,
                                    previous_trusted_checkpoint=baseline_cp,
                                    recommended_next_step="Append-only guarantee violated; preserve monitor_entries as evidence.",
                                    evidence_key=f"idx:{idx}:{m_row.leaf_hash}->{served_hash_hex}",
                                )

                # 5. Independently derive key history & check NEW entries (when prefix is consistent & trusted)
                bad_sig_indices: set[int] = set()
                derived_keys: dict[str, dict[str, Any]] | None = None
                if prefix_trusted and served_entries and self.pinned_registrar_pub is not None:
                    derived = derive_key_history(
                        served_entries,
                        registrar_key_id=self.settings.registrar_key_id,
                        registrar_pub=self.pinned_registrar_pub,
                    )
                    derived_keys = derived["keys"]
                    for viol in derived["violations"]:
                        bad_sig_indices.add(viol["index"])
                        record_alert(
                            kind="BAD_ISSUER_SIGNATURE",
                            dept=served_entries[viol["index"]].get("dept"),
                            ref=viol.get("ref"),
                            log_index=viol["index"],
                            checkpoint_size=latest_cp["size"],
                            observed=f"Key event violation at index {viol['index']}: {viol['reason']}",
                            expected_vs_observed={"violation": viol["reason"], "kind": viol["kind"]},
                            failed_check="derive_key_history",
                            relevant_checkpoint=latest_cp,
                            previous_trusted_checkpoint=baseline_cp,
                            recommended_next_step="Investigate unauthorized or malformed key lifecycle event in log.",
                            extra_details={"reason": viol["reason"]},
                            evidence_key=f"keyviol:{viol['index']}:{viol['reason']}",
                        )
                    pub_map = {kid: k["public_key_hex"] for kid, k in enrolled_keys.items()}
                    for prob in verify_published_keys(derived_keys, pub_map):
                        record_alert(
                            kind="BAD_ISSUER_SIGNATURE",
                            dept=None,
                            ref=f"key:{prob['key_id']}",
                            log_index=None,
                            checkpoint_size=latest_cp["size"],
                            observed=f"Published key {prob['key_id']} failed commitment check",
                            expected_vs_observed={"key_id": prob["key_id"], "problem": prob["reason"]},
                            failed_check="verify_published_keys",
                            relevant_checkpoint=latest_cp,
                            previous_trusted_checkpoint=baseline_cp,
                            recommended_next_step="Audit /log/keys against logged key_enroll commitments.",
                            extra_details={"reason": "published key does not match commitment"},
                            evidence_key=f"pubmismatch:{prob['key_id']}:{prob['reason']}",
                        )

                if prefix_trusted and latest_cp["size"] > len(mirrored_rows):
                    prev_log_time: str | None = None
                    if mirrored_rows:
                        last_idx = max(mirrored_rows.keys())
                        prev_log_time = json.loads(mirrored_rows[last_idx].entry_json).get("log_time")

                    for idx in range(len(mirrored_rows), len(served_entries)):
                        entry = served_entries[idx]
                        if entry.get("kind") in KEY_EVENT_KINDS:
                            prev_log_time = entry.get("log_time", prev_log_time)
                            continue
                        key_id = entry.get("key_id")
                        key_info = enrolled_keys.get(key_id)
                        sig_reason: str | None = None
                        sig_valid = False

                        if derived_keys is not None:
                            dept_reason = check_department_entry(derived_keys, entry, idx)
                            if dept_reason is not None:
                                sig_reason = dept_reason
                            elif key_info and key_info.get("dept") == entry.get("dept"):
                                try:
                                    pub_bytes = bytes.fromhex(key_info["public_key_hex"])
                                    if sha256_hex(pub_bytes) == derived_keys[key_id]["commitment"]:
                                        sig_valid = verify_entry_signature(entry, pub_bytes)
                                except ValueError:
                                    sig_valid = False
                        else:
                            if key_info and key_info.get("dept") == entry.get("dept"):
                                try:
                                    sig_valid = verify_entry_signature(entry, bytes.fromhex(key_info["public_key_hex"]))
                                except ValueError:
                                    sig_valid = False

                        if not sig_valid:
                            bad_sig_indices.add(idx)
                            extra = {"reason": sig_reason} if sig_reason else None
                            record_alert(
                                kind="BAD_ISSUER_SIGNATURE",
                                dept=entry.get("dept"),
                                ref=entry.get("ref"),
                                log_index=idx,
                                checkpoint_size=latest_cp["size"],
                                observed=(
                                    f"Entry at index {idx} failed key-history/signature check ({sig_reason or key_id})"
                                ),
                                expected_vs_observed={
                                    "key_id": key_id,
                                    "enrolled": key_id in enrolled_keys,
                                    "reason": sig_reason or "invalid_signature",
                                },
                                failed_check="verify_entry_signature",
                                relevant_checkpoint=latest_cp,
                                previous_trusted_checkpoint=baseline_cp,
                                recommended_next_step="Investigate colluding log or unauthorized key usage.",
                                extra_details=extra,
                                evidence_key=f"idx:{idx}:{entry.get('sig','')[:16]}:{sig_reason or ''}",
                            )

                        # Backdating check
                        log_time_str = entry.get("log_time", "")
                        claimed_str = entry.get("claimed_date", "")
                        try:
                            log_date = datetime.strptime(log_time_str[:10], "%Y-%m-%d").date()
                            claimed_date = datetime.strptime(claimed_str, "%Y-%m-%d").date()
                            delta_days = (log_date - claimed_date).days
                            if delta_days > self.settings.backdate_tolerance_days:
                                record_alert(
                                    kind="BACKDATED",
                                    dept=entry.get("dept"),
                                    ref=entry.get("ref"),
                                    log_index=idx,
                                    checkpoint_size=latest_cp["size"],
                                    observed=f"claimed_date {claimed_str} is {delta_days} days before log_time {log_time_str}",
                                    expected_vs_observed={
                                        "max_tolerance_days": self.settings.backdate_tolerance_days,
                                        "actual_delta_days": delta_days,
                                        "claimed_date": claimed_str,
                                        "log_time": log_time_str,
                                    },
                                    failed_check="backdate_tolerance",
                                    relevant_checkpoint=latest_cp,
                                    previous_trusted_checkpoint=baseline_cp,
                                    recommended_next_step="Audit department issuance timestamp and clerk activity.",
                                    evidence_key=f"backdate:{idx}:{claimed_str}:{log_time_str}",
                                )
                        except ValueError:
                            pass

                        # Non-monotonic log_time check
                        if prev_log_time is not None and log_time_str < prev_log_time:
                            record_alert(
                                kind="BACKDATED",
                                dept=entry.get("dept"),
                                ref=entry.get("ref"),
                                log_index=idx,
                                checkpoint_size=latest_cp["size"],
                                observed=f"non-monotonic log_time at index {idx}: {log_time_str} < {prev_log_time}",
                                expected_vs_observed={
                                    "previous_log_time": prev_log_time,
                                    "observed_log_time": log_time_str,
                                },
                                failed_check="monotonic_log_time",
                                relevant_checkpoint=latest_cp,
                                previous_trusted_checkpoint=baseline_cp,
                                recommended_next_step="Investigate log clock manipulation or out-of-order insertion.",
                                extra_details={"reason": "non-monotonic log_time"},
                                evidence_key=f"nonmono:{idx}:{prev_log_time}->{log_time_str}",
                            )
                        prev_log_time = log_time_str

                # 7. Persist checkpoint (trusted or untrusted evidence) & mirror entries ONLY if prefix_trusted
                now_ts = self._now()
                if prefix_trusted:
                    if baseline_row is None or latest_cp["size"] > baseline_row.size:
                        session.add(
                            MonitorCheckpointRow(
                                size=latest_cp["size"],
                                root=latest_cp["root"],
                                time=latest_cp["time"],
                                sig_json=json.dumps(latest_cp),
                                trusted=True,
                                observed_at=now_ts,
                            )
                        )
                    for idx in range(len(mirrored_rows), len(served_entries)):
                        row = MonitorEntryRow(
                            idx=idx,
                            entry_json=canonical_str(served_entries[idx]),
                            leaf_hash=served_hashes[idx].hex(),
                            observed_at=now_ts,
                        )
                        session.add(row)
                        mirrored_rows[idx] = row
                        new_entries_count += 1
                else:
                    session.add(
                        MonitorCheckpointRow(
                            size=latest_cp["size"],
                            root=latest_cp["root"],
                            time=latest_cp["time"],
                            sig_json=json.dumps(latest_cp),
                            trusted=False,
                            observed_at=now_ts,
                        )
                    )

                # 6. Department audit (& citizen-path audit when log prefix is trusted)
                self._audit_departments(
                    session=session,
                    poll_id=poll_id,
                    mirrored_rows=mirrored_rows,
                    enrolled_keys=enrolled_keys,
                    relevant_cp=latest_cp,
                    baseline_cp=baseline_cp,
                    record_alert=record_alert,
                    run_public_package_audit=prefix_trusted,
                    skip_indices=bad_sig_indices,
                )

                # 8. Witness check (pinned witness keys; re-verify any evidence heads with pinned log key)
                self._check_witnesses(
                    latest_cp=latest_cp,
                    baseline_cp=baseline_cp,
                    record_alert=record_alert,
                )

                poll_row.finished_at = self._now()
                poll_row.new_entries = new_entries_count
                poll_row.alerts_raised = len(new_alerts)
                session.commit()
                return {
                    "poll_id": poll_id,
                    "ok": True,
                    "new_entries": new_entries_count,
                    "alerts_raised": len(new_alerts),
                    "new_alerts": new_alerts,
                }
            except Exception as exc:
                poll_row.finished_at = self._now()
                poll_row.ok = False
                poll_row.error = str(exc)
                session.commit()
                raise

    def _audit_departments(
        self,
        *,
        session: Session,
        poll_id: int,
        mirrored_rows: dict[int, MonitorEntryRow],
        enrolled_keys: dict[str, dict[str, Any]],
        relevant_cp: dict[str, Any],
        baseline_cp: dict[str, Any] | None,
        record_alert: Any,
        run_public_package_audit: bool = True,
        skip_indices: set[int] | None = None,
    ) -> None:
        if not mirrored_rows:
            return

        skip = skip_indices or set()
        # Build latest logged entry per ref for record-chain kinds
        latest_by_ref: dict[str, tuple[int, dict[str, Any]]] = {}
        for idx in sorted(mirrored_rows.keys()):
            if idx in skip:
                continue
            entry = json.loads(mirrored_rows[idx].entry_json)
            if entry.get("kind") not in RECORD_CHAIN_KINDS:
                continue
            ref = entry["ref"]
            prev = latest_by_ref.get(ref)
            if prev is None or entry["version"] >= prev[1]["version"]:
                latest_by_ref[ref] = (idx, entry)

        active_refs = {
            ref: pair
            for ref, pair in latest_by_ref.items()
            if pair[1].get("kind") != "revoke"
        }
        if not active_refs:
            return

        export_resp = self.dept_client.get(
            "/audit/export",
            headers={"Authorization": f"Bearer {self.settings.audit_token}"},
        )
        export_resp.raise_for_status()
        export_records = export_resp.json().get("records", [])

        # Latest non-superseded (highest version) per (dept, ref) in export
        dept_latest: dict[str, dict[str, Any]] = {}
        for rec_row in export_records:
            ref = rec_row["ref"]
            if ref not in dept_latest or rec_row["version"] > dept_latest[ref]["version"]:
                dept_latest[ref] = rec_row

        enrolled_pub_map = {
            kid: k["public_key_hex"]
            for kid, k in enrolled_keys.items()
        }

        now_ts = self._now()
        sampled = 0
        for ref, (log_idx, logged_entry) in active_refs.items():
            dept = logged_entry["dept"]
            exp = dept_latest.get(ref)
            if exp is None:
                session.add(
                    AuditObservationRow(
                        poll_id=poll_id,
                        dept=dept,
                        ref=ref,
                        version=logged_entry["version"],
                        present=False,
                        computed_commitment=None,
                        observed_at=now_ts,
                    )
                )
                record_alert(
                    kind="RECORD_DELETED",
                    dept=dept,
                    ref=ref,
                    log_index=log_idx,
                    checkpoint_size=relevant_cp.get("size"),
                    observed=f"Logged record {ref} (v{logged_entry['version']}) missing from department audit export",
                    expected_vs_observed={
                        "expected_ref": ref,
                        "expected_version": logged_entry["version"],
                        "observed": None,
                    },
                    failed_check="department_record_presence",
                    relevant_checkpoint=relevant_cp,
                    previous_trusted_checkpoint=baseline_cp,
                    recommended_next_step="Restore deleted record from backup and audit department DB access.",
                    evidence_key=f"deleted:{ref}:v{logged_entry['version']}",
                )
                continue

            computed = compute_commitment(exp["record"], bytes.fromhex(exp["salt"]))
            session.add(
                AuditObservationRow(
                    poll_id=poll_id,
                    dept=dept,
                    ref=ref,
                    version=exp["version"],
                    present=True,
                    computed_commitment=computed,
                    observed_at=now_ts,
                )
            )

            export_ok = True
            if exp["version"] < logged_entry["version"]:
                export_ok = False
                record_alert(
                    kind="RECORD_TAMPERED",
                    dept=dept,
                    ref=ref,
                    log_index=log_idx,
                    checkpoint_size=relevant_cp.get("size"),
                    observed=f"Department version rolled back for {ref}: observed v{exp['version']} < logged v{logged_entry['version']}",
                    expected_vs_observed={
                        "expected_version": logged_entry["version"],
                        "observed_version": exp["version"],
                        "expected_commitment_prefix": logged_entry["commitment"][:16],
                        "observed_commitment_prefix": computed[:16],
                    },
                    failed_check="department_version_check",
                    relevant_checkpoint=relevant_cp,
                    previous_trusted_checkpoint=baseline_cp,
                    recommended_next_step="Restore latest version in department DB and investigate rollback.",
                    extra_details={"reason": "version rolled back"},
                    evidence_key=f"rollback:{ref}:{exp['version']}<{logged_entry['version']}",
                )
            elif computed != logged_entry["commitment"]:
                export_ok = False
                record_alert(
                    kind="RECORD_TAMPERED",
                    dept=dept,
                    ref=ref,
                    log_index=log_idx,
                    checkpoint_size=relevant_cp.get("size"),
                    observed=f"Department record commitment mismatch for {ref} at log index {log_idx}",
                    expected_vs_observed={
                        "expected_commitment_prefix": logged_entry["commitment"][:16],
                        "observed_commitment_prefix": computed[:16],
                        "log_index": log_idx,
                    },
                    failed_check="department_commitment_match",
                    relevant_checkpoint=relevant_cp,
                    previous_trusted_checkpoint=baseline_cp,
                    recommended_next_step="Compare department record against prior versions and backups.",
                    evidence_key=f"tamper:{ref}:v{logged_entry['version']}:{computed[:16]}",
                )

            # Citizen-path audit (up to AUDIT_SAMPLE_MAX, when log prefix is trusted)
            if run_public_package_audit and sampled < self.settings.audit_sample_max:
                sampled += 1
                pkg_resp = self.dept_client.get(f"/departments/{dept}/records/{ref}/package")
                if pkg_resp.status_code != 200:
                    record_alert(
                        kind="RECORD_TAMPERED",
                        dept=dept,
                        ref=ref,
                        log_index=log_idx,
                        checkpoint_size=relevant_cp.get("size"),
                        observed=f"Public proof package endpoint returned HTTP {pkg_resp.status_code} for {ref}",
                        expected_vs_observed={"expected_status": 200, "observed_status": pkg_resp.status_code},
                        failed_check="public_package_fetch",
                        relevant_checkpoint=relevant_cp,
                        previous_trusted_checkpoint=baseline_cp,
                        recommended_next_step="Inspect department public package endpoint.",
                        extra_details={"source": "public_package"},
                        evidence_key=f"pubpkg_http:{ref}:{pkg_resp.status_code}",
                    )
                else:
                    pkg = pkg_resp.json()
                    verdict = verify_package(
                        pkg,
                        trusted_log_pub=self.pinned_log_pub_hex,
                        trusted_issuer_pubs=enrolled_pub_map,
                    )
                    agrees_with_export = (
                        pkg.get("record") == exp["record"]
                        and pkg.get("entry", {}).get("commitment") == exp["commitment"]
                        and pkg.get("entry", {}).get("version") == exp["version"]
                    )
                    # Raise public_package alert if export was clean and package failed, or if package disagrees with export
                    if (export_ok and (not verdict["valid"] or not verdict["keys_verified"])) or not agrees_with_export:
                        record_alert(
                            kind="RECORD_TAMPERED",
                            dept=dept,
                            ref=ref,
                            log_index=log_idx,
                            checkpoint_size=relevant_cp.get("size"),
                            observed=f"Public proof package failed verification or disagreed with audit export for {ref}",
                            expected_vs_observed={
                                "package_valid": verdict["valid"],
                                "keys_verified": verdict["keys_verified"],
                                "agrees_with_export": agrees_with_export,
                                "errors": verdict["errors"],
                            },
                            failed_check="public_package_verification",
                            relevant_checkpoint=relevant_cp,
                            previous_trusted_checkpoint=baseline_cp,
                            recommended_next_step="Compare citizen-facing package endpoint against audit export and log.",
                            extra_details={"source": "public_package"},
                            evidence_key=f"pubpkg_bad:{ref}:{sha256_hex(json.dumps(pkg, sort_keys=True).encode())[:16]}",
                        )

    def _check_witnesses(
        self,
        *,
        latest_cp: dict[str, Any],
        baseline_cp: dict[str, Any] | None,
        record_alert: Any,
    ) -> None:
        """Check configured witnesses using pinned witness keys; never alert on lag or outage."""
        if not self.witness_clients:
            return
        new_status: dict[str, str] = {}
        for wid, client in self.witness_clients.items():
            pinned_w_hex = self.settings.witness_pubkeys.get(wid)
            if not pinned_w_hex:
                new_status[wid] = "unreachable"
                continue
            w_pub = bytes.fromhex(pinned_w_hex)
            try:
                cosig_resp = client.get("/witness/cosigned")
                if cosig_resp.status_code == 404:
                    new_status[wid] = "lagging"
                elif cosig_resp.status_code >= 500:
                    new_status[wid] = "unreachable"
                elif cosig_resp.status_code == 200:
                    data = cosig_resp.json()
                    w_cp = data.get("checkpoint", {})
                    w_cosig = data.get("cosignature", {})
                    if verify_checkpoint(w_cp, self.pinned_log_pub) and verify_cosignature(w_cosig, w_cp, w_pub):
                        if w_cp["size"] == latest_cp["size"] and w_cp["root"] != latest_cp["root"]:
                            roots = sorted([w_cp["root"], latest_cp["root"]])
                            record_alert(
                                kind="SPLIT_VIEW",
                                dept=None,
                                ref=None,
                                log_index=None,
                                checkpoint_size=latest_cp["size"],
                                observed=f"Witness {wid} cosigned a conflicting root at size {latest_cp['size']}",
                                expected_vs_observed={"witness_root": w_cp["root"], "log_root": latest_cp["root"]},
                                failed_check="witness_cosignature_consistency",
                                relevant_checkpoint=latest_cp,
                                previous_trusted_checkpoint=baseline_cp,
                                recommended_next_step="Escalate cryptographic equivocation proof from witness.",
                                extra_details={"conflicting_heads": [w_cp, latest_cp], "witness_id": wid},
                                evidence_key=f"wit_split:{w_cp['size']}:{roots[0]}:{roots[1]}",
                            )
                            new_status[wid] = "ok"
                        elif w_cp["size"] < latest_cp["size"]:
                            new_status[wid] = "lagging"
                            # A lagging witness is only status; but its cosigned head must still be
                            # consistent with the log's current head (hard evidence if not).
                            self._check_head_pair(
                                wid=wid,
                                head_a=w_cp,
                                head_b=latest_cp,
                                baseline_cp=baseline_cp,
                                record_alert=record_alert,
                            )
                        else:
                            new_status[wid] = "ok"
                    else:
                        new_status[wid] = "lagging"
                else:
                    new_status[wid] = "unreachable"

                # Re-verify any equivocation evidence heads with the pinned LOG key before alerting
                ev_resp = client.get("/witness/evidence")
                if ev_resp.status_code == 200:
                    for ev in ev_resp.json().get("evidence", []):
                        if ev.get("kind") not in ("SPLIT_VIEW", "CONSISTENCY_FAIL"):
                            continue
                        details = ev.get("details", {})
                        head_a = details.get("previous_checkpoint")
                        head_b = details.get("observed_checkpoint")
                        if isinstance(head_a, dict) and isinstance(head_b, dict):
                            self._check_head_pair(
                                wid=wid,
                                head_a=head_a,
                                head_b=head_b,
                                baseline_cp=baseline_cp,
                                record_alert=record_alert,
                            )
            except Exception:
                new_status[wid] = "unreachable"
        self._witness_status = new_status

    def _check_head_pair(
        self,
        *,
        wid: str,
        head_a: dict[str, Any],
        head_b: dict[str, Any],
        baseline_cp: dict[str, Any] | None,
        record_alert: Any,
    ) -> None:
        """Raise SPLIT_VIEW only on hard evidence about two heads.

        Both heads must verify under the PINNED log key. Then either:
          - same size, different roots, or
          - different sizes and the log's own consistency proof between them fails verification.
        If the log cannot produce a proof (non-200), that is NOT evidence and raises no alert.
        """
        try:
            if not (
                verify_checkpoint(head_a, self.pinned_log_pub) and verify_checkpoint(head_b, self.pinned_log_pub)
            ):
                return
        except Exception:
            return

        if head_a["size"] == head_b["size"]:
            if head_a["root"] == head_b["root"]:
                return
            roots = sorted([head_a["root"], head_b["root"]])
            record_alert(
                kind="SPLIT_VIEW",
                dept=None,
                ref=None,
                log_index=None,
                checkpoint_size=head_b["size"],
                observed=f"Witness {wid} reported verified SPLIT_VIEW evidence at size {head_b['size']}",
                expected_vs_observed={"head_a_root": head_a["root"], "head_b_root": head_b["root"]},
                failed_check="witness_evidence_reverify",
                relevant_checkpoint=head_b,
                previous_trusted_checkpoint=head_a,
                recommended_next_step="Escalate cryptographic equivocation proof preserved by witness.",
                extra_details={"conflicting_heads": [head_a, head_b], "witness_id": wid},
                evidence_key=f"wit_ev:{head_a['size']}:{roots[0]}:{roots[1]}",
            )
            return

        first, second = (head_a, head_b) if head_a["size"] < head_b["size"] else (head_b, head_a)
        if first["size"] <= 0:
            return
        resp = self.log_client.get(
            "/log/proof/consistency", params={"first": first["size"], "second": second["size"]}
        )
        if resp.status_code != 200:
            return  # log could not produce a proof: status only, never an alert
        proof_hex = resp.json().get("proof", [])
        try:
            consistent = verify_consistency(
                first["size"],
                second["size"],
                bytes.fromhex(first["root"]),
                bytes.fromhex(second["root"]),
                [bytes.fromhex(p) for p in proof_hex],
            )
        except ValueError:
            consistent = False
        if consistent:
            return
        record_alert(
            kind="SPLIT_VIEW",
            dept=None,
            ref=None,
            log_index=None,
            checkpoint_size=second["size"],
            observed=(
                f"Two validly signed heads (sizes {first['size']} and {second['size']}) "
                "fail the consistency proof"
            ),
            expected_vs_observed={
                "first_size": first["size"],
                "first_root": first["root"],
                "second_size": second["size"],
                "second_root": second["root"],
            },
            failed_check="witness_consistency_proof",
            relevant_checkpoint=second,
            previous_trusted_checkpoint=first,
            recommended_next_step="Escalate: the log signed two heads that cannot belong to one append-only history.",
            extra_details={
                "conflicting_heads": [first, second],
                "consistency_proof": proof_hex,
                "witness_id": wid,
            },
            evidence_key=f"wit_cons:{first['size']}:{first['root']}:{second['size']}:{second['root']}",
        )

    def compare_heads(self, head_a: dict[str, Any], head_b: dict[str, Any]) -> dict[str, Any]:
        """Verify two signed checkpoints with the pinned log key and flag SPLIT_VIEW if equivocating."""
        if not verify_checkpoint(head_a, self.pinned_log_pub) or not verify_checkpoint(head_b, self.pinned_log_pub):
            raise ValueError("Both checkpoints must carry valid signatures under the pinned log key")
        with self._lock, self.session_factory() as session:
            now_ts = self._now()
            for h in (head_a, head_b):
                session.add(
                    MonitorCheckpointRow(
                        size=h["size"],
                        root=h["root"],
                        time=h["time"],
                        sig_json=json.dumps(h),
                        trusted=False,
                        observed_at=now_ts,
                    )
                )
            if head_a["size"] == head_b["size"] and head_a["root"] != head_b["root"]:
                baseline_row = self._get_latest_trusted_cp(session)
                baseline_cp = json.loads(baseline_row.sig_json) if baseline_row else None
                roots = sorted([head_a["root"], head_b["root"]])
                alert, _ = self._raise_alert(
                    session,
                    poll_id=None,
                    kind="SPLIT_VIEW",
                    dept=None,
                    ref=None,
                    log_index=None,
                    checkpoint_size=head_a["size"],
                    observed=f"Two conflicting validly signed checkpoints at size {head_a['size']}",
                    expected_vs_observed={"head_a_root": head_a["root"], "head_b_root": head_b["root"]},
                    failed_check="compare_heads",
                    relevant_checkpoint=head_b,
                    previous_trusted_checkpoint=baseline_cp,
                    recommended_next_step="Escalate cryptographic equivocation proof.",
                    extra_details={"conflicting_heads": [head_a, head_b]},
                    evidence_key=f"compare:{head_a['size']}:{roots[0]}:{roots[1]}",
                )
                session.commit()
                return {"split_view": True, "alert": alert}
            session.commit()
            return {"split_view": False, "alert": None}

    def list_alerts(
        self,
        *,
        status: str | None = None,
        kind: str | None = None,
        limit: int = 100,
    ) -> list[dict[str, Any]]:
        with self.session_factory() as session:
            stmt = select(AlertRow).order_by(AlertRow.id.desc()).limit(limit)
            if status:
                stmt = stmt.where(AlertRow.status == status)
            if kind:
                stmt = stmt.where(AlertRow.kind == kind)
            return [self._alert_to_dict(r) for r in session.execute(stmt).scalars().all()]

    def get_alert(self, alert_id: int) -> dict[str, Any] | None:
        with self.session_factory() as session:
            row = session.get(AlertRow, alert_id)
            return self._alert_to_dict(row) if row else None

    def ack_alert(self, alert_id: int) -> dict[str, Any] | None:
        with self._lock, self.session_factory() as session:
            row = session.get(AlertRow, alert_id)
            if row is None:
                return None
            row.status = "acknowledged"
            session.commit()
            return self._alert_to_dict(row)

    def list_checkpoints(self, limit: int = 50) -> list[dict[str, Any]]:
        with self.session_factory() as session:
            rows = (
                session.execute(
                    select(MonitorCheckpointRow).order_by(MonitorCheckpointRow.id.desc()).limit(limit)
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
                    "trusted": r.trusted,
                    "observed_at": r.observed_at,
                    "checkpoint": json.loads(r.sig_json),
                }
                for r in rows
            ]

    def get_status(self) -> dict[str, Any]:
        with self.session_factory() as session:
            last_poll = session.execute(
                select(PollRunRow).order_by(PollRunRow.id.desc()).limit(1)
            ).scalar_one_or_none()
            trusted_cp = self._get_latest_trusted_cp(session)
            entries_mirrored = session.execute(select(func.count(MonitorEntryRow.idx))).scalar_one()
            open_alerts = session.execute(
                select(func.count(AlertRow.id)).where(AlertRow.status == "open")
            ).scalar_one()
            return {
                "pinned_log_pub": self.pinned_log_pub_hex,
                "entries_mirrored": entries_mirrored,
                "open_alerts": open_alerts,
                "trusted_checkpoint": json.loads(trusted_cp.sig_json) if trusted_cp else None,
                "witness_status": dict(self._witness_status),
                "last_poll": {
                    "id": last_poll.id,
                    "started_at": last_poll.started_at,
                    "finished_at": last_poll.finished_at,
                    "ok": last_poll.ok,
                    "new_entries": last_poll.new_entries,
                    "alerts_raised": last_poll.alerts_raised,
                    "error": last_poll.error,
                }
                if last_poll
                else None,
            }

    def get_stats(self) -> dict[str, Any]:
        with self.session_factory() as session:
            rows = session.execute(select(AlertRow.kind, AlertRow.status)).all()
            by_kind: dict[str, int] = {}
            open_by_kind: dict[str, int] = {}
            for kind, status in rows:
                by_kind[kind] = by_kind.get(kind, 0) + 1
                if status == "open":
                    open_by_kind[kind] = open_by_kind.get(kind, 0) + 1
            entries_mirrored = session.execute(select(func.count(MonitorEntryRow.idx))).scalar_one()
            last_poll = session.execute(
                select(PollRunRow).order_by(PollRunRow.id.desc()).limit(1)
            ).scalar_one_or_none()
            return {
                "counts_by_kind": by_kind,
                "open_counts_by_kind": open_by_kind,
                "entries_mirrored": entries_mirrored,
                "last_poll_time": last_poll.finished_at if last_poll else None,
            }
