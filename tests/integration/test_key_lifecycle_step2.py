"""Integration tests for Phase 5c Step (ii): registrar key events, cache integrity, rotation & boundaries."""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from attacks.app import create_attacks_app
from attacks.config import AttackSettings
from pramansetu_core.crypto import generate_keypair
from pramansetu_core.keys import (
    STATUS_ACTIVE,
    STATUS_NOT_YET_ENROLLED,
    STATUS_REVOKED_BEFORE_ENTRY,
    STATUS_SUSPECT_WINDOW,
    build_key_revoke,
)
from pramansetu_core.verify import verify_package
from scripts.registrar import enroll_key, load_or_create_registrar_keypair, revoke_key, rotate_key
from services.departments.app import create_departments_app
from services.departments.config import DepartmentSettings
from services.log.app import create_log_app
from services.log.config import LogSettings
from services.log.db import create_log_engine, init_log_db
from services.log.models import EnrolledKeyRow
from services.log.service import TrustLogService
from services.monitor.app import create_monitor_app
from services.monitor.config import MonitorSettings


class _Clock:
    def __init__(self) -> None:
        self.t = datetime(2026, 12, 18, 12, 0, 0, tzinfo=timezone.utc)

    def __call__(self) -> datetime:
        v = self.t
        self.t += timedelta(seconds=1)
        return v


def _make_lifecycle_stack(tmp_path: Path):
    keys_dir = tmp_path / "keys"
    reg_dir = tmp_path / "registrar_keys"
    reg_priv, reg_pub = load_or_create_registrar_keypair(reg_dir, pub_out_dir=keys_dir)
    clock = _Clock()
    log_db = f"sqlite:///{tmp_path / 'log.db'}"
    dept_db = f"sqlite:///{tmp_path / 'dept.db'}"
    log_cfg = LogSettings(
        database_url=log_db,
        keys_dir=str(keys_dir),
        registrar_pubkey_hex=reg_pub.hex(),
    )
    log_app = create_log_app(log_cfg, clock=clock)
    log_client = TestClient(log_app)

    dept_cfg = DepartmentSettings(
        database_url=dept_db,
        keys_dir=str(keys_dir),
        log_url="http://testserver",
        audit_token="aud",
    )
    dept_app = create_departments_app(dept_cfg, log_client=log_client, clock=clock, enrol_on_startup=False)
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
    return {
        "log_app": log_app,
        "log": log_client,
        "log_cfg": log_cfg,
        "dept_app": dept_app,
        "dept": dept_client,
        "reg_priv": reg_priv,
        "reg_pub": reg_pub,
        "keys_dir": keys_dir,
        "reg_dir": reg_dir,
        "clock": clock,
        "log_db": log_db,
        "dept_db": dept_db,
    }


def test_enrolled_keys_cache_tamper_fails_startup_integrity(tmp_path: Path) -> None:
    s = _make_lifecycle_stack(tmp_path)
    # Clean restart succeeds
    TrustLogService(s["log_cfg"], init_log_db(create_log_engine(s["log_db"])), clock=s["clock"])

    # Tamper enrolled_keys cache table directly (flip status to revoked without a logged key_revoke)
    sf = init_log_db(create_log_engine(s["log_db"]))
    with sf() as session:
        row = session.get(EnrolledKeyRow, "revenue-key-1")
        assert row is not None
        row.status = "revoked"
        session.commit()

    with pytest.raises(RuntimeError, match="enrolled_keys cache disagrees"):
        TrustLogService(s["log_cfg"], sf, clock=s["clock"])


def test_key_rotation_old_records_verify_and_revoked_dept_refuses(tmp_path: Path) -> None:
    s = _make_lifecycle_stack(tmp_path)
    # Issue record under revenue-key-1 (index 3)
    pkg_old = s["dept"].post("/departments/revenue/records", json={"cert": "OLD-1", "amt": 100}).json()
    assert pkg_old["entry"]["key_id"] == "revenue-key-1"
    assert pkg_old["index"] == 3

    # Create revenue-key-2 files in KEYS_DIR and rotate via registrar
    k2_priv, k2_pub = generate_keypair()
    (s["keys_dir"] / "revenue-key-2.key").write_text(k2_priv.hex() + "\n", encoding="utf-8")
    os.chmod(s["keys_dir"] / "revenue-key-2.key", 0o600)
    (s["keys_dir"] / "revenue-key-2.pub").write_text(k2_pub.hex() + "\n", encoding="utf-8")

    old_pub = bytes.fromhex((s["keys_dir"] / "revenue.pub").read_text(encoding="utf-8").strip())
    rotate_key(
        s["log"],
        registrar_key_id="registrar-1",
        registrar_priv=s["reg_priv"],
        dept="revenue",
        new_key_id="revenue-key-2",
        new_pub=k2_pub,
        old_key_id="revenue-key-1",
        old_pub=old_pub,
    )

    # New record automatically signs with revenue-key-2
    pkg_new = s["dept"].post("/departments/revenue/records", json={"cert": "NEW-2", "amt": 200}).json()
    assert pkg_new["entry"]["key_id"] == "revenue-key-2"

    # Build indexed issuer_keys from /log/keys and verify BOTH old and new records
    keys_resp = s["log"].get("/log/keys").json()
    cp_size = s["log"].get("/log/checkpoint").json()["size"]
    issuer_keys = {
        k["key_id"]: {
            "public_key_hex": k["public_key_hex"],
            "enrolled_index": k["enrolled_index"],
            "revoked_index": k["revoked_index"],
            "compromised_from_index": k["compromised_from_index"],
        }
        for k in keys_resp["keys"]
    }
    v_old = verify_package(
        pkg_old,
        trusted_log_pub=keys_resp["log_pub"],
        trusted_issuer_keys=issuer_keys,
        bundle_checkpoint_size=cp_size,
    )
    v_new = verify_package(
        pkg_new,
        trusted_log_pub=keys_resp["log_pub"],
        trusted_issuer_keys=issuer_keys,
        bundle_checkpoint_size=cp_size,
    )
    assert v_old["valid"] is True and v_old["key_status"] == STATUS_ACTIVE
    assert v_new["valid"] is True and v_new["key_status"] == STATUS_ACTIVE

    # Revoke revenue-key-2 as well -> department has NO active key and refuses to sign
    revoke_key(
        s["log"],
        registrar_key_id="registrar-1",
        registrar_priv=s["reg_priv"],
        dept="revenue",
        target_key_id="revenue-key-2",
        target_pub=k2_pub,
    )
    refused = s["dept"].post("/departments/revenue/records", json={"cert": "NO-KEY"})
    assert refused.status_code == 409


def test_trust_rule_boundaries_and_compromised_from_index_malformed(tmp_path: Path) -> None:
    s = _make_lifecycle_stack(tmp_path)
    # 3 enrolls are at indices 0, 1, 2 (revenue-key-1 at 0)
    # Idempotent enroll does not append a new entry
    idem = enroll_key(
        s["log"],
        registrar_key_id="registrar-1",
        registrar_priv=s["reg_priv"],
        dept="revenue",
        target_key_id="revenue-key-1",
        target_pub=bytes.fromhex((s["keys_dir"] / "revenue.pub").read_text(encoding="utf-8").strip()),
    )
    assert idem["already_enrolled"] is True
    assert s["log"].get("/log/checkpoint").json()["size"] == 3

    # Entry at e+1 (index 3 for land/rti, > 0 for revenue) is valid; index 0 is key_enroll itself
    assert s["log"].get("/log/entry/0").json()["entry"]["kind"] == "key_enroll"
    p3 = s["dept"].post("/departments/revenue/records", json={"v": 3}).json()  # idx 3
    p4 = s["dept"].post("/departments/revenue/records", json={"v": 4}).json()  # idx 4 (suspect start)
    p5 = s["dept"].post("/departments/revenue/records", json={"v": 5}).json()  # idx 5 (just before revoke at 6)
    assert [p3["index"], p4["index"], p5["index"]] == [3, 4, 5]

    rev_pub = bytes.fromhex((s["keys_dir"] / "revenue.pub").read_text(encoding="utf-8").strip())

    # compromised_from_index above revoke index (7 > 6) must be rejected as malformed (422)
    bad_rev = build_key_revoke(
        registrar_key_id="registrar-1",
        registrar_private_key=s["reg_priv"],
        dept="revenue",
        target_key_id="revenue-key-1",
        target_public_key=rev_pub,
        claimed_date="2026-12-18",
        compromised_from_index=7,
    )
    r_bad = s["log"].post("/log/append", json={**bad_rev, "public_key_hex": rev_pub.hex()})
    assert r_bad.status_code == 422

    # Valid revoke at index 6 with compromised_from_index=4 -> [4, 6) is suspect_window
    rev_res = revoke_key(
        s["log"],
        registrar_key_id="registrar-1",
        registrar_priv=s["reg_priv"],
        dept="revenue",
        target_key_id="revenue-key-1",
        target_pub=rev_pub,
        compromised_from_index=4,
    )
    assert rev_res["index"] == 6

    keys_resp = s["log"].get("/log/keys").json()
    issuer_keys = {
        k["key_id"]: {
            "public_key_hex": k["public_key_hex"],
            "enrolled_index": k["enrolled_index"],
            "revoked_index": k["revoked_index"],
            "compromised_from_index": k["compromised_from_index"],
        }
        for k in keys_resp["keys"]
    }
    cp_size = s["log"].get("/log/checkpoint").json()["size"]

    # Index 3 (< 4) -> active_at_log_index; Index 4 & 5 ([4, 6)) -> suspect_window (inclusive start, exclusive revoke)
    assert verify_package(p3, trusted_log_pub=keys_resp["log_pub"], trusted_issuer_keys=issuer_keys, bundle_checkpoint_size=cp_size)["key_status"] == STATUS_ACTIVE
    assert verify_package(p4, trusted_log_pub=keys_resp["log_pub"], trusted_issuer_keys=issuer_keys, bundle_checkpoint_size=cp_size)["key_status"] == STATUS_SUSPECT_WINDOW
    assert verify_package(p5, trusted_log_pub=keys_resp["log_pub"], trusted_issuer_keys=issuer_keys, bundle_checkpoint_size=cp_size)["key_status"] == STATUS_SUSPECT_WINDOW

    # Anything after key_revoke for that ref (second revoke) is rejected with 409 after_revoke
    dup_rev = build_key_revoke(
        registrar_key_id="registrar-1",
        registrar_private_key=s["reg_priv"],
        dept="revenue",
        target_key_id="revenue-key-1",
        target_public_key=rev_pub,
        claimed_date="2026-12-18",
    )
    r_after = s["log"].post("/log/append", json={**dup_rev, "public_key_hex": rev_pub.hex()})
    assert r_after.status_code == 409
    assert r_after.json()["detail"]["code"] == "after_revoke"

    # Also verify not_yet_enrolled / revoked_before_entry boundary helper sanity
    from pramansetu_core.keys import key_status

    assert key_status(issuer_keys, "revenue-key-1", 0) == STATUS_NOT_YET_ENROLLED
    assert key_status(issuer_keys, "revenue-key-1", 6) == STATUS_REVOKED_BEFORE_ENTRY


def test_log_rewrite_of_key_enroll_entry_caught_by_monitor(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("DEMO_MODE", "true")
    monkeypatch.setenv("DEMO_TOKEN", "demo-tok")
    s = _make_lifecycle_stack(tmp_path)
    mon_db = f"sqlite:///{tmp_path / 'mon.db'}"
    mon_app = create_monitor_app(
        MonitorSettings(
            database_url=mon_db,
            log_url="http://testserver",
            dept_url="http://testserver",
            audit_token="aud",
            monitor_token="mon-tok",
            log_pubkey_hex=s["log_app"].state.service.log_pub.hex(),
            poll_interval=0,
        ),
        log_client=s["log"],
        dept_client=s["dept"],
        clock=s["clock"],
        enable_background_poll=False,
    )
    mon = TestClient(mon_app)
    mon_hdr = {"Authorization": "Bearer mon-tok"}

    s["dept"].post("/departments/revenue/records", json={"a": 1})
    assert mon.post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0

    atk_app = create_attacks_app(
        AttackSettings(
            demo_mode=True,
            demo_token="demo-tok",
            log_database_url=s["log_db"],
            dept_database_url=s["dept_db"],
            monitor_database_url=mon_db,
            keys_dir=str(s["keys_dir"]),
            log_url="http://testserver",
            dept_url="http://testserver",
            monitor_url="http://testserver",
            audit_token="aud",
            monitor_token="mon-tok",
            registrar_keys_dir=str(s["reg_dir"]),
        ),
        log_client=s["log"],
        dept_client=s["dept"],
        monitor_client=mon,
    )
    atk = TestClient(atk_app)
    # Rewrite the key_enroll entry at index 0
    r = atk.post("/attacks/log-rewrite", json={"index": 0}, headers={"Authorization": "Bearer demo-tok"})
    assert r.status_code == 200
    mon.post("/monitor/poll", headers=mon_hdr)
    kinds = {a["kind"] for a in mon.get("/monitor/alerts").json()["alerts"]}
    assert {"CONSISTENCY_FAIL", "LOG_ENTRY_CHANGED"}.issubset(kinds)
