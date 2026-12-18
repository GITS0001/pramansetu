"""Integration tests for Monitor, Attack Simulator, and all 10+ security invariants."""

from __future__ import annotations

import ast
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from attacks.app import create_attacks_app
from attacks.config import AttackSettings
from pramansetu_core.checkpoint import create_checkpoint
from pramansetu_core.crypto import generate_keypair
from scripts.pin_log_key import pin_log_key
from scripts.registrar import enroll_key, load_or_create_registrar_keypair
from services.departments.app import create_departments_app
from services.departments.config import DepartmentSettings
from services.log.app import create_log_app
from services.log.config import LogSettings
from services.monitor.app import create_monitor_app
from services.monitor.config import MonitorSettings

REQUIRED_ALERT_DETAIL_KEYS = {
    "observed",
    "expected_vs_observed",
    "failed_check",
    "relevant_checkpoint",
    "previous_trusted_checkpoint",
    "recommended_next_step",
}


class StepClock:
    def __init__(self, start: datetime | None = None) -> None:
        self.current = start or datetime(2026, 12, 17, 10, 0, 0, tzinfo=timezone.utc)

    def __call__(self) -> datetime:
        val = self.current
        self.current += timedelta(seconds=1)
        return val


def _build_full_stack(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    *,
    demo_mode: bool = True,
    backdate_tolerance_days: int = 1,
    entry_batch_size: int = 500,
):
    keys_dir = str(tmp_path / "keys")
    reg_keys_dir = str(tmp_path / "registrar_keys")
    reg_priv, reg_pub = load_or_create_registrar_keypair(Path(reg_keys_dir), pub_out_dir=Path(keys_dir))
    clock = StepClock()
    log_db = f"sqlite:///{tmp_path / 'log.db'}"
    dept_db = f"sqlite:///{tmp_path / 'dept.db'}"
    mon_db = f"sqlite:///{tmp_path / 'monitor.db'}"

    monkeypatch.setenv("DEMO_MODE", "true" if demo_mode else "false")
    monkeypatch.setenv("DEMO_TOKEN", "demo-secret-token")

    log_cfg = LogSettings(
        database_url=log_db,
        keys_dir=keys_dir,
        registrar_pubkey_hex=reg_pub.hex(),
        checkpoint_every=1,
    )
    log_app = create_log_app(log_cfg, clock=clock)
    log_client = TestClient(log_app)

    dept_cfg = DepartmentSettings(
        database_url=dept_db,
        keys_dir=keys_dir,
        log_url="http://testserver",
        audit_token="audit-secret-token",
    )
    dept_app = create_departments_app(
        dept_cfg, log_client=log_client, clock=clock, enrol_on_startup=False
    )
    dept_client = TestClient(dept_app)
    dept_client.__enter__()

    # Enrol department keys via registrar (indices 0, 1, 2)
    for dept, (kid, _priv, pub) in dept_app.state.service._keys.items():
        enroll_key(
            log_client,
            registrar_key_id="registrar-1",
            registrar_priv=reg_priv,
            dept=dept,
            target_key_id=kid,
            target_pub=pub,
        )

    log_pub_hex = log_app.state.service.log_pub.hex()
    mon_cfg = MonitorSettings(
        database_url=mon_db,
        log_url="http://testserver",
        dept_url="http://testserver",
        audit_token="audit-secret-token",
        monitor_token="monitor-secret-token",
        log_pubkey_hex=log_pub_hex,
        poll_interval=0,
        backdate_tolerance_days=backdate_tolerance_days,
        entry_batch_size=entry_batch_size,
    )
    mon_app = create_monitor_app(
        mon_cfg,
        log_client=log_client,
        dept_client=dept_client,
        clock=clock,
        enable_background_poll=False,
    )
    mon_client = TestClient(mon_app)

    atk_cfg = AttackSettings(
        demo_mode=True,
        demo_token="demo-secret-token",
        log_database_url=log_db,
        dept_database_url=dept_db,
        monitor_database_url=mon_db,
        keys_dir=keys_dir,
        log_url="http://testserver",
        dept_url="http://testserver",
        monitor_url="http://testserver",
        audit_token="audit-secret-token",
        monitor_token="monitor-secret-token",
        registrar_keys_dir=reg_keys_dir,
    )
    atk_app = create_attacks_app(
        atk_cfg,
        log_client=log_client,
        dept_client=dept_client,
        monitor_client=mon_client,
    )
    atk_client = TestClient(atk_app)
    return {
        "log_app": log_app,
        "dept_app": dept_app,
        "mon_app": mon_app,
        "atk_app": atk_app,
        "log": log_client,
        "dept": dept_client,
        "mon": mon_client,
        "atk": atk_client,
        "clock": clock,
        "keys_dir": Path(keys_dir),
    }


def _poll(mon: TestClient) -> dict:
    r = mon.post("/monitor/poll", headers={"Authorization": "Bearer monitor-secret-token"})
    assert r.status_code == 200, r.text
    return r.json()


def _open_alert_kinds(mon: TestClient) -> list[str]:
    r = mon.get("/monitor/alerts", params={"status": "open"})
    assert r.status_code == 200
    return [a["kind"] for a in r.json()["alerts"]]


def test_1_clean_run_with_correction_and_revoke_zero_alerts(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    s = _build_full_stack(tmp_path, monkeypatch, entry_batch_size=2)
    p1 = s["dept"].post("/departments/revenue/records", json={"holder": "A", "amt": 100}).json()
    p2 = s["dept"].post("/departments/land/records", json={"parcel": "L1"}).json()
    p3 = s["dept"].post("/departments/rti/records", json={"req": "R1"}).json()

    assert _poll(s["mon"])["alerts_raised"] == 0
    assert _poll(s["mon"])["alerts_raised"] == 0

    # Legitimate correction and revocation
    ref1 = p1["entry"]["ref"]
    ref2 = p2["entry"]["ref"]
    assert s["dept"].post(f"/departments/revenue/records/{ref1}/correct", json={"holder": "A", "amt": 200}).status_code == 200
    assert s["dept"].post(f"/departments/land/records/{ref2}/revoke", json={"reason": "test"}).status_code == 200

    res = _poll(s["mon"])
    assert res["alerts_raised"] == 0
    assert _open_alert_kinds(s["mon"]) == []
    assert s["mon"].get("/monitor/status").json()["entries_mirrored"] == 8  # 3 key_enroll + 5 record entries
    assert p3["entry"]["ref"]


@pytest.mark.parametrize(
    "attack_name,expected_kinds",
    [
        ("tamper", {"RECORD_TAMPERED"}),
        ("delete", {"RECORD_DELETED"}),
        ("rollback", {"RECORD_TAMPERED"}),
        ("backdate", {"BACKDATED"}),
        ("log-rewrite", {"CONSISTENCY_FAIL", "LOG_ENTRY_CHANGED"}),
        ("log-shrink", {"LOG_SHRANK"}),
        ("split-view", {"SPLIT_VIEW"}),
        ("forge-issuer-blocked", set()),
        ("forge-issuer-colluding", {"BAD_ISSUER_SIGNATURE"}),
    ],
)
def test_2_and_3_every_attack_raises_exact_expected_alerts_and_complete_details(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, attack_name: str, expected_kinds: set[str]
) -> None:
    s = _build_full_stack(tmp_path, monkeypatch)
    demo_hdr = {"Authorization": "Bearer demo-secret-token"}

    p1 = s["dept"].post("/departments/revenue/records", json={"holder": "Clean", "val": 1}).json()
    p2 = s["dept"].post("/departments/land/records", json={"parcel": "P1", "val": 1}).json()
    ref1 = p1["entry"]["ref"]
    ref2 = p2["entry"]["ref"]
    if attack_name == "rollback":
        s["dept"].post(f"/departments/land/records/{ref2}/correct", json={"parcel": "P1", "val": 2})

    assert _poll(s["mon"])["alerts_raised"] == 0

    if attack_name == "tamper":
        r = s["atk"].post("/attacks/tamper", json={"dept": "revenue", "ref": ref1}, headers=demo_hdr)
    elif attack_name == "delete":
        r = s["atk"].post("/attacks/delete", json={"dept": "revenue", "ref": ref1}, headers=demo_hdr)
    elif attack_name == "rollback":
        r = s["atk"].post("/attacks/rollback", json={"dept": "land", "ref": ref2}, headers=demo_hdr)
    elif attack_name == "backdate":
        r = s["atk"].post("/attacks/backdate", json={"dept": "revenue"}, headers=demo_hdr)
    elif attack_name == "log-rewrite":
        r = s["atk"].post("/attacks/log-rewrite", json={"index": 3}, headers=demo_hdr)
    elif attack_name == "log-shrink":
        r = s["atk"].post("/attacks/log-shrink", json={"count": 1}, headers=demo_hdr)
    elif attack_name == "split-view":
        r = s["atk"].post("/attacks/split-view", headers=demo_hdr)
    elif attack_name == "forge-issuer-blocked":
        r = s["atk"].post("/attacks/forge-issuer", json={"mode": "blocked"}, headers=demo_hdr)
    elif attack_name == "forge-issuer-colluding":
        r = s["atk"].post("/attacks/forge-issuer", json={"mode": "colluding-log"}, headers=demo_hdr)
    else:
        raise AssertionError(attack_name)

    assert r.status_code == 200, r.text
    assert set(r.json()["expected_alert_kinds"]) == expected_kinds

    if attack_name != "split-view":
        _poll(s["mon"])

    alerts = s["mon"].get("/monitor/alerts").json()["alerts"]
    assert {a["kind"] for a in alerts} == expected_kinds
    for alert in alerts:
        assert REQUIRED_ALERT_DETAIL_KEYS.issubset(alert["details"].keys())
        if attack_name == "rollback":
            assert alert["details"].get("reason") == "version rolled back"

    # Untrusted checkpoint baseline check: after log-rewrite, a second poll keeps comparing
    # against the original trusted checkpoint and alerts remain open.
    if attack_name == "log-rewrite":
        _poll(s["mon"])
        cps = s["mon"].get("/monitor/checkpoints").json()["checkpoints"]
        assert any(c["trusted"] is False for c in cps)
        assert {a["kind"] for a in s["mon"].get("/monitor/alerts", params={"status": "open"}).json()["alerts"]} == expected_kinds


def test_4_alert_deduplication_and_stays_open_until_ack(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    s = _build_full_stack(tmp_path, monkeypatch)
    demo_hdr = {"Authorization": "Bearer demo-secret-token"}
    pkg = s["dept"].post("/departments/revenue/records", json={"v": 1}).json()
    ref = pkg["entry"]["ref"]
    _poll(s["mon"])

    s["atk"].post("/attacks/tamper", json={"dept": "revenue", "ref": ref}, headers=demo_hdr)
    p_first = _poll(s["mon"])
    assert p_first["alerts_raised"] == 1
    first_alert = s["mon"].get("/monitor/alerts").json()["alerts"][0]

    # Second poll updates last_seen without creating a duplicate alert
    p_second = _poll(s["mon"])
    assert p_second["alerts_raised"] == 0
    alerts = s["mon"].get("/monitor/alerts").json()["alerts"]
    assert len(alerts) == 1
    assert alerts[0]["last_seen"] >= first_alert["last_seen"]
    assert alerts[0]["status"] == "open"

    # Ack closes it
    ack = s["mon"].post(f"/monitor/alerts/{alerts[0]['id']}/ack")
    assert ack.status_code == 200
    assert ack.json()["status"] == "acknowledged"


def test_5_independence_import_scan_and_offline_evidence(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    # AST import scan: services/monitor must import NOTHING from services.log or services.departments
    monitor_dir = Path(__file__).resolve().parents[2] / "services" / "monitor"
    for py_file in monitor_dir.glob("*.py"):
        tree = ast.parse(py_file.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for alias in node.names:
                    assert not alias.name.startswith("services.log")
                    assert not alias.name.startswith("services.departments")
            elif isinstance(node, ast.ImportFrom) and node.module:
                assert not node.module.startswith("services.log")
                assert not node.module.startswith("services.departments")

    # Even with dept tampered AND log shrunk, monitor detects both using its own stored copies
    s = _build_full_stack(tmp_path, monkeypatch)
    demo_hdr = {"Authorization": "Bearer demo-secret-token"}
    p1 = s["dept"].post("/departments/revenue/records", json={"x": 1}).json()
    s["dept"].post("/departments/land/records", json={"y": 2})
    _poll(s["mon"])

    s["atk"].post("/attacks/tamper", json={"dept": "revenue", "ref": p1["entry"]["ref"]}, headers=demo_hdr)
    s["atk"].post("/attacks/log-shrink", json={"count": 1}, headers=demo_hdr)
    _poll(s["mon"])
    assert {"LOG_SHRANK", "RECORD_TAMPERED"}.issubset(set(_open_alert_kinds(s["mon"])))


def test_6_untrusted_log_bad_checkpoint_sig_and_root_mismatch(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    s = _build_full_stack(tmp_path, monkeypatch)
    s["dept"].post("/departments/revenue/records", json={"a": 1})
    _poll(s["mon"])

    # Serve a checkpoint signed by a wrong key -> BAD_CHECKPOINT_SIG
    wrong_priv, _ = generate_keypair()
    bad_cp = create_checkpoint(
        log="bharat-trust-log",
        size=1,
        root="00" * 32,
        private_key=wrong_priv,
        time="2026-12-17T10:05:00Z",
    )
    orig_get = s["mon_app"].state.service.log_client.get

    def fake_bad_sig_get(url: str, **kwargs):
        if url == "/log/checkpoint":
            return httpx.Response(200, json=bad_cp, request=httpx.Request("GET", url))
        return orig_get(url, **kwargs)

    monkeypatch.setattr(s["mon_app"].state.service.log_client, "get", fake_bad_sig_get)
    _poll(s["mon"])
    assert "BAD_CHECKPOINT_SIG" in _open_alert_kinds(s["mon"])

    # Issue a 2nd record (tree size 3 key_enroll + 2 records = 5), then serve mismatched root -> ROOT_MISMATCH
    monkeypatch.setattr(s["mon_app"].state.service.log_client, "get", orig_get)
    s["dept"].post("/departments/revenue/records", json={"a": 2})

    log_priv = s["log_app"].state.service._log_priv
    mismatched_cp = create_checkpoint(
        log="bharat-trust-log",
        size=5,
        root="ab" * 32,
        private_key=log_priv,
        time="2026-12-17T10:06:00Z",
    )

    def fake_root_mismatch_get(url: str, **kwargs):
        if url == "/log/checkpoint":
            return httpx.Response(200, json=mismatched_cp, request=httpx.Request("GET", url))
        return orig_get(url, **kwargs)

    monkeypatch.setattr(s["mon_app"].state.service.log_client, "get", fake_root_mismatch_get)
    _poll(s["mon"])
    assert "ROOT_MISMATCH" in _open_alert_kinds(s["mon"])


def test_7_backdate_boundaries_and_non_monotonic_log_time(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    s = _build_full_stack(tmp_path, monkeypatch, backdate_tolerance_days=1)
    demo_hdr = {"Authorization": "Bearer demo-secret-token"}

    # Exactly at tolerance (1 day earlier than 2026-12-17) -> OK
    r_ok = s["dept"].post(
        "/departments/revenue/records",
        params={"claimed_date": "2026-12-16"},
        json={"ok": True},
        headers=demo_hdr,
    )
    assert r_ok.status_code == 200
    assert _poll(s["mon"])["alerts_raised"] == 0

    # One day past tolerance (2 days earlier) -> BACKDATED
    r_bad = s["dept"].post(
        "/departments/revenue/records",
        params={"claimed_date": "2026-12-15"},
        json={"ok": False},
        headers=demo_hdr,
    )
    assert r_bad.status_code == 200
    _poll(s["mon"])
    assert "BACKDATED" in _open_alert_kinds(s["mon"])

    # Non-monotonic log_time: move clock backwards on log service
    s["clock"].current = datetime(2026, 12, 16, 1, 0, 0, tzinfo=timezone.utc)
    s["dept"].post("/departments/land/records", json={"clock": "backwards"})
    _poll(s["mon"])
    alerts = s["mon"].get("/monitor/alerts", params={"kind": "BACKDATED"}).json()["alerts"]
    assert any(a["details"].get("reason") == "non-monotonic log_time" for a in alerts)


def test_8_split_view_stores_both_heads_and_is_self_proving(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    s = _build_full_stack(tmp_path, monkeypatch)
    demo_hdr = {"Authorization": "Bearer demo-secret-token"}
    s["dept"].post("/departments/revenue/records", json={"a": 1})
    _poll(s["mon"])

    r = s["atk"].post("/attacks/split-view", headers=demo_hdr)
    assert r.status_code == 200
    alerts = s["mon"].get("/monitor/alerts", params={"kind": "SPLIT_VIEW"}).json()["alerts"]
    assert len(alerts) == 1
    heads = alerts[0]["details"]["conflicting_heads"]
    assert len(heads) == 2
    assert heads[0]["size"] == heads[1]["size"]
    assert heads[0]["root"] != heads[1]["root"]


def test_9_reset_restores_clean_state_with_zero_alerts(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    s = _build_full_stack(tmp_path, monkeypatch)
    demo_hdr = {"Authorization": "Bearer demo-secret-token"}
    pkg = s["dept"].post("/departments/revenue/records", json={"x": 1}).json()
    _poll(s["mon"])
    s["atk"].post("/attacks/tamper", json={"dept": "revenue", "ref": pkg["entry"]["ref"]}, headers=demo_hdr)
    _poll(s["mon"])
    assert len(_open_alert_kinds(s["mon"])) == 1

    reset_resp = s["atk"].post("/demo/reset", params={"confirm": "true"}, headers=demo_hdr)
    assert reset_resp.status_code == 200
    assert reset_resp.json()["seeded_records"] == 15
    assert reset_resp.json()["poll_alerts_raised"] == 0
    assert _open_alert_kinds(s["mon"]) == []


def test_10_demo_mode_off_refuses_attacks_and_blocks_hooks(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DEMO_MODE", "false")
    monkeypatch.setenv("DEMO_TOKEN", "demo-secret-token")
    monkeypatch.setenv("ADMIN_TOKEN", "admin-secret-token")
    monkeypatch.setenv("AUDIT_TOKEN", "audit-secret-token")
    monkeypatch.setenv("MONITOR_TOKEN", "monitor-secret-token")
    monkeypatch.setenv("LOG_DATABASE_URL", "sqlite:///:memory:")
    monkeypatch.setenv("DEPT_DATABASE_URL", "sqlite:///:memory:")
    monkeypatch.setenv("MONITOR_DATABASE_URL", "sqlite:///:memory:")

    with pytest.raises(RuntimeError, match="DEMO_MODE=true"):
        AttackSettings.from_env()

    s = _build_full_stack(tmp_path, monkeypatch, demo_mode=False)
    r_claim = s["dept"].post(
        "/departments/revenue/records",
        params={"claimed_date": "2020-01-01"},
        json={"x": 1},
        headers={"Authorization": "Bearer demo-secret-token"},
    )
    assert r_claim.status_code == 403

    r_reload = s["log"].post("/demo/reload", headers={"Authorization": "Bearer demo-secret-token"})
    assert r_reload.status_code == 403


def test_11_citizen_path_audit_detects_tampered_public_package_and_pin_log_key(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    s = _build_full_stack(tmp_path, monkeypatch)
    pkg = s["dept"].post("/departments/revenue/records", json={"holder": "A", "amt": 100}).json()
    ref = pkg["entry"]["ref"]
    assert _poll(s["mon"])["alerts_raised"] == 0

    # Export is clean, but public package endpoint returns tampered record
    orig_dept_get = s["mon_app"].state.service.dept_client.get

    def fake_tampered_pkg_get(url: str, **kwargs):
        if url == f"/departments/revenue/records/{ref}/package":
            bad_pkg = dict(pkg, record={"holder": "A", "amt": 999999})
            return httpx.Response(200, json=bad_pkg)
        return orig_dept_get(url, **kwargs)

    monkeypatch.setattr(s["mon_app"].state.service.dept_client, "get", fake_tampered_pkg_get)
    _poll(s["mon"])
    alerts = s["mon"].get("/monitor/alerts", params={"kind": "RECORD_TAMPERED"}).json()["alerts"]
    assert any(a["details"].get("source") == "public_package" for a in alerts)

    # Test pin_log_key.py + LOG_PUBKEY_FILE loading
    env_file = tmp_path / ".env"
    pinned = pin_log_key(s["keys_dir"], env_file)
    assert pinned == s["log_app"].state.service.log_pub.hex()
    assert f"LOG_PUBKEY_HEX={pinned}" in env_file.read_text(encoding="utf-8")
