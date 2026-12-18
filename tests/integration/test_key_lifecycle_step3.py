"""Integration tests for Phase 5c Step (iii): Monitor key history, false positives, and compromised-key."""

from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from attacks.app import create_attacks_app
from attacks.config import AttackSettings
from pramansetu_core.canonical import canonical_str
from pramansetu_core.checkpoint import create_checkpoint
from pramansetu_core.crypto import compute_commitment, generate_keypair, generate_salt
from pramansetu_core.entries import append_log_time, build_entry, hash_log_entry
from pramansetu_core.keys import (
    REASON_AFTER_KEY_REVOKE,
    REASON_NOT_REGISTRAR,
    REASON_REENROLLED,
    REASON_SIGNED_AFTER_REVOCATION,
    REASON_SIGNED_BEFORE_ENROLMENT,
    build_key_enroll,
    build_key_revoke,
)
from pramansetu_core.merkle import MerkleTree
from scripts.registrar import enroll_key, load_or_create_registrar_keypair, revoke_key, rotate_key
from services.departments.app import create_departments_app
from services.departments.config import DepartmentSettings
from services.log.app import create_log_app
from services.log.config import LogSettings
from services.log.db import create_log_engine, init_log_db
from services.log.models import CheckpointRow, EnrolledKeyRow, LogEntryRow
from services.monitor.app import create_monitor_app
from services.monitor.config import MonitorSettings


class _Clock:
    def __init__(self) -> None:
        self.t = datetime(2026, 12, 18, 12, 0, 0, tzinfo=timezone.utc)

    def __call__(self) -> datetime:
        v = self.t
        self.t += timedelta(seconds=1)
        return v


def _make_step3_stack(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("DEMO_MODE", "true")
    monkeypatch.setenv("DEMO_TOKEN", "demo-tok")

    keys_dir = tmp_path / "keys"
    reg_dir = tmp_path / "registrar_keys"
    reg_priv, reg_pub = load_or_create_registrar_keypair(reg_dir, pub_out_dir=keys_dir)
    clock = _Clock()
    log_db = f"sqlite:///{tmp_path / 'log.db'}"
    dept_db = f"sqlite:///{tmp_path / 'dept.db'}"
    mon_db = f"sqlite:///{tmp_path / 'mon.db'}"

    log_app = create_log_app(
        LogSettings(database_url=log_db, keys_dir=str(keys_dir), registrar_pubkey_hex=reg_pub.hex()),
        clock=clock,
    )
    log_client = TestClient(log_app)

    dept_app = create_departments_app(
        DepartmentSettings(database_url=dept_db, keys_dir=str(keys_dir), log_url="http://testserver", audit_token="aud"),
        log_client=log_client,
        clock=clock,
        enrol_on_startup=False,
    )
    dept_client = TestClient(dept_app)
    dept_client.__enter__()

    for dept, (kid, _priv, pub) in dept_app.state.service._keys.items():
        enroll_key(
            log_client,
            registrar_key_id="registrar-1",
            registrar_priv=reg_priv,
            dept=dept,
            target_key_id=kid,
            target_pub=pub,
        )

    mon_app = create_monitor_app(
        MonitorSettings(
            database_url=mon_db,
            log_url="http://testserver",
            dept_url="http://testserver",
            audit_token="aud",
            monitor_token="mon-tok",
            log_pubkey_hex=log_app.state.service.log_pub.hex(),
            registrar_pubkey_hex=reg_pub.hex(),
            poll_interval=0,
        ),
        log_client=log_client,
        dept_client=dept_client,
        clock=clock,
        enable_background_poll=False,
    )
    mon_client = TestClient(mon_app)

    atk_app = create_attacks_app(
        AttackSettings(
            demo_mode=True,
            demo_token="demo-tok",
            log_database_url=log_db,
            dept_database_url=dept_db,
            monitor_database_url=mon_db,
            keys_dir=str(keys_dir),
            log_url="http://testserver",
            dept_url="http://testserver",
            monitor_url="http://testserver",
            audit_token="aud",
            monitor_token="mon-tok",
            registrar_keys_dir=str(reg_dir),
        ),
        log_client=log_client,
        dept_client=dept_client,
        monitor_client=mon_client,
    )
    return {
        "log_app": log_app,
        "log": log_client,
        "dept": dept_client,
        "mon": mon_client,
        "atk": TestClient(atk_app),
        "reg_priv": reg_priv,
        "reg_pub": reg_pub,
        "keys_dir": keys_dir,
        "log_db": log_db,
    }


def test_legitimate_rotation_and_revoke_raise_zero_alerts(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    s = _make_step3_stack(tmp_path, monkeypatch)
    mon_hdr = {"Authorization": "Bearer mon-tok"}

    s["dept"].post("/departments/revenue/records", json={"v": 1})
    s["dept"].post("/departments/land/records", json={"v": 1})
    assert s["mon"].post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0

    # Legitimate rotation for revenue
    k2_priv, k2_pub = generate_keypair()
    (s["keys_dir"] / "revenue-key-2.key").write_text(k2_priv.hex() + "\n", encoding="utf-8")
    os.chmod(s["keys_dir"] / "revenue-key-2.key", 0o600)
    (s["keys_dir"] / "revenue-key-2.pub").write_text(k2_pub.hex() + "\n", encoding="utf-8")
    old_rev_pub = bytes.fromhex((s["keys_dir"] / "revenue.pub").read_text(encoding="utf-8").strip())
    rotate_key(
        s["log"],
        registrar_key_id="registrar-1",
        registrar_priv=s["reg_priv"],
        dept="revenue",
        new_key_id="revenue-key-2",
        new_pub=k2_pub,
        old_key_id="revenue-key-1",
        old_pub=old_rev_pub,
    )
    s["dept"].post("/departments/revenue/records", json={"v": 2})

    # Legitimate revoke for land (after records already issued)
    old_land_pub = bytes.fromhex((s["keys_dir"] / "land.pub").read_text(encoding="utf-8").strip())
    revoke_key(
        s["log"],
        registrar_key_id="registrar-1",
        registrar_priv=s["reg_priv"],
        dept="land",
        target_key_id="land-key-1",
        target_pub=old_land_pub,
    )

    res = s["mon"].post("/monitor/poll", headers=mon_hdr).json()
    assert res["alerts_raised"] == 0
    assert s["mon"].get("/monitor/alerts").json()["alerts"] == []


def test_compromised_key_attack_full_lifecycle(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    s = _make_step3_stack(tmp_path, monkeypatch)
    mon_hdr = {"Authorization": "Bearer mon-tok"}
    demo_hdr = {"Authorization": "Bearer demo-tok"}

    # Issue a clean earlier legitimate record before compromise
    s["dept"].post("/departments/revenue/records", json={"cert": "LEGIT-BEFORE", "amt": 100})
    assert s["mon"].post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0

    atk_resp = s["atk"].post("/attacks/compromised-key", json={"dept": "revenue"}, headers=demo_hdr)
    assert atk_resp.status_code == 200, atk_resp.text
    outcomes = atk_resp.json()["outcomes"]
    assert outcomes["accepted_before_revocation"] is True
    assert outcomes["earlier_record_status"] == "active_at_log_index"
    assert outcomes["suspect_window_flagged"] is True
    assert outcomes["post_revocation_rejected"] is True

    # Monitor poll catches the colluding-log post-revocation forgery
    s["mon"].post("/monitor/poll", headers=mon_hdr)
    alerts = s["mon"].get("/monitor/alerts", params={"kind": "BAD_ISSUER_SIGNATURE"}).json()["alerts"]
    assert any(a["details"].get("reason") == REASON_SIGNED_AFTER_REVOCATION for a in alerts)


def test_monitor_detects_all_key_event_and_published_key_violations(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    s = _make_step3_stack(tmp_path, monkeypatch)
    mon_hdr = {"Authorization": "Bearer mon-tok"}
    demo_hdr = {"Authorization": "Bearer demo-tok"}
    s["mon"].post("/monitor/poll", headers=mon_hdr)

    rev_pub = bytes.fromhex((s["keys_dir"] / "revenue.pub").read_text(encoding="utf-8").strip())
    rogue_priv, rogue_pub = generate_keypair()

    # Force 3 invalid key events + 1 signed-before-enrolment directly into colluding log DB
    bad_not_reg = append_log_time(
        build_key_enroll(
            registrar_key_id="registrar-1",
            registrar_private_key=rogue_priv,
            dept="revenue",
            target_key_id="revenue-key-bad",
            target_public_key=rogue_pub,
            claimed_date="2026-12-18",
        )
    )
    bad_reenroll = append_log_time(
        build_key_enroll(
            registrar_key_id="registrar-1",
            registrar_private_key=s["reg_priv"],
            dept="revenue",
            target_key_id="revenue-key-1",
            target_public_key=rev_pub,
            claimed_date="2026-12-18",
        )
    )
    valid_revoke = append_log_time(
        build_key_revoke(
            registrar_key_id="registrar-1",
            registrar_private_key=s["reg_priv"],
            dept="revenue",
            target_key_id="revenue-key-1",
            target_public_key=rev_pub,
            claimed_date="2026-12-18",
        )
    )
    bad_after_revoke = append_log_time(
        build_key_revoke(
            registrar_key_id="registrar-1",
            registrar_private_key=s["reg_priv"],
            dept="revenue",
            target_key_id="revenue-key-1",
            target_public_key=rev_pub,
            claimed_date="2026-12-18",
        )
    )
    # Signed before enrolment: future_key enrolled at idx+1, used at idx
    fut_priv, fut_pub = generate_keypair()
    signed_before = append_log_time(
        build_entry(
            commitment=compute_commitment({"early": True}, generate_salt()),
            dept="revenue",
            key_id="revenue-key-future",
            ref="revenue-early0000001",
            version=1,
            claimed_date="2026-12-18",
            kind="issue",
            prev_version=None,
            private_key=fut_priv,
        )
    )
    fut_enroll = append_log_time(
        build_key_enroll(
            registrar_key_id="registrar-1",
            registrar_private_key=s["reg_priv"],
            dept="revenue",
            target_key_id="revenue-key-future",
            target_public_key=fut_pub,
            claimed_date="2026-12-18",
        )
    )

    sf = init_log_db(create_log_engine(s["log_db"]))
    with sf() as session:
        rows = session.execute(select(LogEntryRow).order_by(LogEntryRow.idx.asc())).scalars().all()
        leaves = [bytes.fromhex(r.leaf_hash) for r in rows]
        idx = len(rows)
        for ent in (bad_not_reg, bad_reenroll, valid_revoke, bad_after_revoke, signed_before, fut_enroll):
            lh = hash_log_entry(ent)
            leaves.append(lh)
            session.add(LogEntryRow(idx=idx, entry_json=canonical_str(ent), leaf_hash=lh.hex()))
            idx += 1
        # Corrupt published key in enrolled_keys cache so /log/keys mismatches logged commitment
        lrow = session.get(EnrolledKeyRow, "land-key-1")
        assert lrow is not None
        lrow.public_key_hex = "00" * 32
        tree = MerkleTree(leaves)
        cp = create_checkpoint(
            log="bharat-trust-log",
            size=tree.size,
            root=tree.root().hex(),
            private_key=s["log_app"].state.service._log_priv,
        )
        session.add(CheckpointRow(size=cp["size"], root=cp["root"], time=cp["time"], sig_json=json.dumps(cp)))
        session.commit()

    s["log"].post("/demo/reload", headers=demo_hdr).raise_for_status()
    s["mon"].post("/monitor/poll", headers=mon_hdr)

    alerts = s["mon"].get("/monitor/alerts", params={"kind": "BAD_ISSUER_SIGNATURE"}).json()["alerts"]
    reasons = {a["details"].get("reason") for a in alerts}
    assert REASON_NOT_REGISTRAR in reasons
    assert REASON_REENROLLED in reasons
    assert REASON_AFTER_KEY_REVOKE in reasons
    assert REASON_SIGNED_BEFORE_ENROLMENT in reasons
    assert "published key does not match commitment" in reasons
