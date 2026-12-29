"""Integration tests for Witness service (w1, w2), fork refusal, evidence, and quorum."""

from __future__ import annotations

import ast
from datetime import datetime, timedelta, timezone
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from pramansetu_core.checkpoint import create_checkpoint
from pramansetu_core.crypto import sha256_hex
from pramansetu_core.packaging import decode_package, encode_package
from pramansetu_core.verify import verify_package
from scripts.registrar import enroll_key, load_or_create_registrar_keypair
from services.departments.app import create_departments_app
from services.departments.config import DepartmentSettings
from services.log.app import create_log_app
from services.log.config import LogSettings
from services.monitor.app import create_monitor_app
from services.monitor.config import MonitorSettings
from services.witness.app import create_witness_app
from services.witness.config import WitnessSettings


class _Clock:
    def __init__(self) -> None:
        self.t = datetime(2026, 12, 18, 10, 0, 0, tzinfo=timezone.utc)

    def __call__(self) -> datetime:
        v = self.t
        self.t += timedelta(seconds=1)
        return v


def _make_witness_stack(tmp_path: Path):
    keys_dir = str(tmp_path / "keys")
    reg_priv, reg_pub = load_or_create_registrar_keypair(tmp_path / "registrar_keys", pub_out_dir=Path(keys_dir))
    clock = _Clock()
    log_app = create_log_app(
        LogSettings(database_url=f"sqlite:///{tmp_path / 'log.db'}", keys_dir=keys_dir, registrar_pubkey_hex=reg_pub.hex()),
        clock=clock,
    )
    log_client = TestClient(log_app)
    dept_app = create_departments_app(
        DepartmentSettings(
            database_url=f"sqlite:///{tmp_path / 'dept.db'}",
            keys_dir=keys_dir,
            log_url="http://testserver",
            audit_token="aud",
        ),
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

    log_pub_hex = log_app.state.service.log_pub.hex()
    w1_app = create_witness_app(
        WitnessSettings(
            witness_id="w1",
            database_url=f"sqlite:///{tmp_path / 'w1.db'}",
            keys_dir=keys_dir,
            log_url="http://testserver",
            witness_token="wit-secret",
            log_pubkey_hex=log_pub_hex,
            poll_interval=0,
        ),
        log_client=log_client,
        clock=clock,
        enable_background_poll=False,
    )
    w2_app = create_witness_app(
        WitnessSettings(
            witness_id="w2",
            database_url=f"sqlite:///{tmp_path / 'w2.db'}",
            keys_dir=keys_dir,
            log_url="http://testserver",
            witness_token="wit-secret",
            log_pubkey_hex=log_pub_hex,
            poll_interval=0,
        ),
        log_client=log_client,
        clock=clock,
        enable_background_poll=False,
    )
    return log_app, dept_client, TestClient(w1_app), TestClient(w2_app), w1_app, w2_app


def test_witness_imports_only_core() -> None:
    witness_dir = Path(__file__).resolve().parents[2] / "services" / "witness"
    for py_file in witness_dir.glob("*.py"):
        tree = ast.parse(py_file.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for alias in node.names:
                    assert not alias.name.startswith("services.log")
                    assert not alias.name.startswith("services.departments")
                    assert not alias.name.startswith("services.monitor")
            elif isinstance(node, ast.ImportFrom) and node.module:
                assert not node.module.startswith("services.log")
                assert not node.module.startswith("services.departments")
                assert not node.module.startswith("services.monitor")


def test_witness_cosigns_honest_growth_and_quorum_verifies(tmp_path: Path) -> None:
    log_app, dept_client, w1, w2, _, _ = _make_witness_stack(tmp_path)
    hdr = {"Authorization": "Bearer wit-secret"}

    # Token required
    assert w1.post("/witness/poll").status_code == 401
    assert w1.post("/witness/poll", headers={"Authorization": "Bearer wrong"}).status_code == 403

    pkg1 = dept_client.post("/departments/revenue/records", json={"holder": "A", "amt": 100}).json()
    assert w1.post("/witness/poll", headers=hdr).json()["cosigned"] is True
    assert w2.post("/witness/poll", headers=hdr).json()["cosigned"] is True

    # Honest growth
    pkg2 = dept_client.post("/departments/land/records", json={"parcel": "L1"}).json()
    r1 = w1.post("/witness/poll", headers=hdr).json()
    r2 = w2.post("/witness/poll", headers=hdr).json()
    assert r1["cosigned"] is True and r2["cosigned"] is True

    w1_pub = w1.get("/witness/pubkey").json()["public_key_hex"]
    w2_pub = w2.get("/witness/pubkey").json()["public_key_hex"]
    assert w1_pub != w2_pub

    # Attach witness_cosignatures to pkg2 and verify 2-of-2 quorum + packaging roundtrip
    pkg2_with_cosig = {
        **pkg2,
        "witness_cosignatures": [r1["cosignature"], r2["cosignature"]],
    }
    res_ok = verify_package(
        pkg2_with_cosig,
        trusted_log_pub=log_app.state.service.log_pub.hex(),
        trusted_witness_pubs={"w1": w1_pub, "w2": w2_pub},
        witness_threshold=2,
    )
    assert res_ok["valid"] is True
    assert res_ok["checks"]["witness_quorum"] is True
    assert res_ok["witness_quorum_detail"] == {"valid": 2, "threshold": 2}

    # Packaging PSP1 roundtrip preserves witness_cosignatures
    assert decode_package(encode_package(pkg2_with_cosig)) == pkg2_with_cosig

    # Insufficient quorum (1 of 2) fails when threshold=2
    res_fail = verify_package(
        {**pkg2, "witness_cosignatures": [r1["cosignature"]]},
        trusted_witness_pubs={"w1": w1_pub, "w2": w2_pub},
        witness_threshold=2,
    )
    assert res_fail["valid"] is False
    assert res_fail["checks"]["witness_quorum"] is False

    # Base verification without trusted_witness_pubs ignores absence
    res_base = verify_package(pkg1)
    assert res_base["valid"] is True
    assert res_base["checks"]["witness_quorum"] is None


def test_witness_refuses_fork_and_preserves_evidence(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    log_app, dept_client, w1, w2, w1_app, _ = _make_witness_stack(tmp_path)
    hdr = {"Authorization": "Bearer wit-secret"}

    dept_client.post("/departments/revenue/records", json={"a": 1})
    assert w1.post("/witness/poll", headers=hdr).json()["cosigned"] is True
    assert w2.post("/witness/poll", headers=hdr).json()["cosigned"] is True

    # Serve a forked checkpoint of the same size (4 = 3 key_enroll + 1 record) with a different root to w1
    log_priv = log_app.state.service._log_priv
    fork_cp = create_checkpoint(
        log="bharat-trust-log",
        size=4,
        root=sha256_hex(b"forked-root"),
        private_key=log_priv,
        time="2026-12-18T10:05:00Z",
    )
    orig_get = w1_app.state.service.log_client.get

    def fake_fork_get(url: str, **kwargs):
        if url == "/log/checkpoint":
            return httpx.Response(200, json=fork_cp, request=httpx.Request("GET", url))
        return orig_get(url, **kwargs)

    monkeypatch.setattr(w1_app.state.service.log_client, "get", fake_fork_get)
    fork_res = w1.post("/witness/poll", headers=hdr).json()
    assert fork_res["cosigned"] is False
    assert fork_res["reason"] == "SPLIT_VIEW"

    ev = w1.get("/witness/evidence").json()["evidence"]
    assert len(ev) == 1
    assert ev[0]["kind"] == "SPLIT_VIEW"


def test_monitor_witness_false_positives_and_real_split_view(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    from attacks.app import create_attacks_app
    from attacks.config import AttackSettings

    monkeypatch.setenv("DEMO_MODE", "true")
    monkeypatch.setenv("DEMO_TOKEN", "demo-tok")

    log_app, dept_client, w1, w2, w1_app, w2_app = _make_witness_stack(tmp_path)
    log_client = TestClient(log_app)
    log_pub_hex = log_app.state.service.log_pub.hex()
    w1_pub = w1.get("/witness/pubkey").json()["public_key_hex"]
    w2_pub = w2.get("/witness/pubkey").json()["public_key_hex"]

    class _DownClient:
        def get(self, *_args, **_kwargs):
            raise httpx.ConnectError("connection refused")

    witness_clients = {"w1": w1, "w2": w2}
    mon_app = create_monitor_app(
        MonitorSettings(
            database_url=f"sqlite:///{tmp_path / 'mon.db'}",
            log_url="http://testserver",
            dept_url="http://testserver",
            audit_token="aud",
            monitor_token="mon-tok",
            log_pubkey_hex=log_pub_hex,
            poll_interval=0,
            witness_pubkeys={"w1": w1_pub, "w2": w2_pub},
        ),
        log_client=log_client,
        dept_client=dept_client,
        witness_clients=witness_clients,
        enable_background_poll=False,
    )
    mon = TestClient(mon_app)
    mon_hdr = {"Authorization": "Bearer mon-tok"}
    wit_hdr = {"Authorization": "Bearer wit-secret"}

    # 1. Witness lagging (never polled yet -> 404 -> lagging, 0 alerts)
    dept_client.post("/departments/revenue/records", json={"a": 1})
    assert mon.post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0
    assert mon.get("/monitor/status").json()["witness_status"] == {"w1": "lagging", "w2": "lagging"}

    # 2. Clean growth with witnesses polled -> ok, 0 alerts
    assert w1.post("/witness/poll", headers=wit_hdr).json()["cosigned"] is True
    assert w2.post("/witness/poll", headers=wit_hdr).json()["cosigned"] is True
    assert mon.post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0
    assert mon.get("/monitor/status").json()["witness_status"] == {"w1": "ok", "w2": "ok"}

    # 3. Witness down/unreachable -> status unreachable, 0 alerts
    mon_app.state.service.witness_clients["w2"] = _DownClient()  # type: ignore[assignment]
    assert mon.post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0
    assert mon.get("/monitor/status").json()["witness_status"]["w2"] == "unreachable"

    # 4. Witness restarted (same DB) -> back to ok, 0 alerts
    mon_app.state.service.witness_clients["w2"] = w2
    assert mon.post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0
    assert mon.get("/monitor/status").json()["witness_status"]["w2"] == "ok"

    # 5. Real split-view attack against w1 + w2 -> w1 refuses, monitor raises SPLIT_VIEW with both heads
    atk_app = create_attacks_app(
        AttackSettings(
            demo_mode=True,
            demo_token="demo-tok",
            log_database_url=f"sqlite:///{tmp_path / 'log.db'}",
            dept_database_url=f"sqlite:///{tmp_path / 'dept.db'}",
            monitor_database_url=f"sqlite:///{tmp_path / 'mon.db'}",
            keys_dir=str(tmp_path / "keys"),
            log_url="http://testserver",
            dept_url="http://testserver",
            monitor_url="http://testserver",
            audit_token="aud",
            monitor_token="mon-tok",
            registrar_keys_dir=str(tmp_path / "registrar_keys"),
            witness_token="wit-secret",
        ),
        log_client=log_client,
        dept_client=dept_client,
        monitor_client=mon,
        witness_clients=witness_clients,
    )
    atk = TestClient(atk_app)
    res = atk.post("/attacks/split-view", headers={"Authorization": "Bearer demo-tok"})
    assert res.status_code == 200
    mon.post("/monitor/poll", headers=mon_hdr)
    alerts = mon.get("/monitor/alerts", params={"kind": "SPLIT_VIEW"}).json()["alerts"]
    assert len(alerts) == 1
    assert len(alerts[0]["details"]["conflicting_heads"]) == 2


def _make_monitor(tmp_path: Path, log_app, dept_client, witness_clients, w1_pub: str, w2_pub: str):
    mon_app = create_monitor_app(
        MonitorSettings(
            database_url=f"sqlite:///{tmp_path / 'mon_patch.db'}",
            log_url="http://testserver",
            dept_url="http://testserver",
            audit_token="aud",
            monitor_token="mon-tok",
            log_pubkey_hex=log_app.state.service.log_pub.hex(),
            poll_interval=0,
            witness_pubkeys={"w1": w1_pub, "w2": w2_pub},
        ),
        log_client=TestClient(log_app),
        dept_client=dept_client,
        witness_clients=witness_clients,
        enable_background_poll=False,
    )
    return mon_app, TestClient(mon_app)


def test_monitor_split_view_on_failed_consistency_between_signed_heads(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    log_app, dept_client, w1, w2, w1_app, _ = _make_witness_stack(tmp_path)
    wit_hdr = {"Authorization": "Bearer wit-secret"}
    mon_hdr = {"Authorization": "Bearer mon-tok"}
    w1_pub = w1.get("/witness/pubkey").json()["public_key_hex"]
    w2_pub = w2.get("/witness/pubkey").json()["public_key_hex"]
    _, mon = _make_monitor(tmp_path, log_app, dept_client, {"w1": w1, "w2": w2}, w1_pub, w2_pub)

    dept_client.post("/departments/revenue/records", json={"a": 1})
    dept_client.post("/departments/land/records", json={"b": 2})
    assert w1.post("/witness/poll", headers=wit_hdr).json()["cosigned"] is True
    assert w2.post("/witness/poll", headers=wit_hdr).json()["cosigned"] is True

    # Real log grows to size 6 (3 key_enroll + 3 records); fork head is size 6 with unrelated root
    dept_client.post("/departments/rti/records", json={"c": 3})
    fork_cp = create_checkpoint(
        log="bharat-trust-log",
        size=6,
        root=sha256_hex(b"inconsistent-history"),
        private_key=log_app.state.service._log_priv,
        time="2026-12-18T11:30:00Z",
    )
    shared_client = w1_app.state.service.log_client
    orig_get = shared_client.get

    def fork_get(url: str, **kwargs):
        if url == "/log/checkpoint":
            return httpx.Response(200, json=fork_cp, request=httpx.Request("GET", url))
        return orig_get(url, **kwargs)

    monkeypatch.setattr(shared_client, "get", fork_get)
    refused = w1.post("/witness/poll", headers=wit_hdr).json()
    monkeypatch.setattr(shared_client, "get", orig_get)
    assert refused["cosigned"] is False
    assert refused["reason"] == "CONSISTENCY_FAIL"

    res = mon.post("/monitor/poll", headers=mon_hdr).json()
    assert res["alerts_raised"] == 1
    alert = mon.get("/monitor/alerts", params={"kind": "SPLIT_VIEW"}).json()["alerts"][0]
    details = alert["details"]
    assert details["failed_check"] == "witness_consistency_proof"
    heads = details["conflicting_heads"]
    assert [h["size"] for h in heads] == [5, 6]
    assert len(details["consistency_proof"]) > 0
    # The lagging w1 is status only
    assert mon.get("/monitor/status").json()["witness_status"]["w1"] == "lagging"


class _EvidenceOverrideClient:
    """Delegates to a real witness client but overrides /witness/evidence."""

    def __init__(self, real, evidence):
        self.real = real
        self.evidence = evidence

    def get(self, url: str, **kwargs):
        if url == "/witness/evidence":
            return httpx.Response(
                200,
                json={"witness_id": "w1", "evidence": self.evidence},
                request=httpx.Request("GET", url),
            )
        return self.real.get(url, **kwargs)


def test_monitor_ignores_unverifiable_or_consistent_witness_evidence(tmp_path: Path) -> None:
    from pramansetu_core.crypto import generate_keypair

    log_app, dept_client, w1, w2, _, _ = _make_witness_stack(tmp_path)
    wit_hdr = {"Authorization": "Bearer wit-secret"}
    mon_hdr = {"Authorization": "Bearer mon-tok"}
    w1_pub = w1.get("/witness/pubkey").json()["public_key_hex"]
    w2_pub = w2.get("/witness/pubkey").json()["public_key_hex"]

    pkg1 = dept_client.post("/departments/revenue/records", json={"a": 1}).json()
    pkg2 = dept_client.post("/departments/land/records", json={"b": 2}).json()
    w1.post("/witness/poll", headers=wit_hdr)
    w2.post("/witness/poll", headers=wit_hdr)

    wrong_priv, _ = generate_keypair()
    bad_a = create_checkpoint(
        log="bharat-trust-log", size=1, root=sha256_hex(b"x"), private_key=wrong_priv, time="2026-12-18T11:00:00Z"
    )
    bad_b = create_checkpoint(
        log="bharat-trust-log", size=2, root=sha256_hex(b"y"), private_key=wrong_priv, time="2026-12-18T11:00:01Z"
    )
    evidence = [
        # heads NOT signed by the pinned log key -> must be ignored
        {"id": 1, "kind": "CONSISTENCY_FAIL", "details": {"previous_checkpoint": bad_a, "observed_checkpoint": bad_b}},
        {"id": 2, "kind": "SPLIT_VIEW", "details": {"previous_checkpoint": bad_a, "observed_checkpoint": bad_a}},
        # genuinely signed AND genuinely consistent heads: claimed failure is not reproducible
        {
            "id": 3,
            "kind": "CONSISTENCY_FAIL",
            "details": {"previous_checkpoint": pkg1["checkpoint"], "observed_checkpoint": pkg2["checkpoint"]},
        },
    ]
    clients = {"w1": _EvidenceOverrideClient(w1, evidence), "w2": w2}
    _, mon = _make_monitor(tmp_path, log_app, dept_client, clients, w1_pub, w2_pub)
    assert mon.post("/monitor/poll", headers=mon_hdr).json()["alerts_raised"] == 0
    assert mon.get("/monitor/alerts").json()["alerts"] == []


def test_witness_real_restart_resumes_and_still_refuses_forks(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    log_app, dept_client, w1, _w2, w1_app, _ = _make_witness_stack(tmp_path)
    hdr = {"Authorization": "Bearer wit-secret"}

    dept_client.post("/departments/revenue/records", json={"a": 1})
    assert w1.post("/witness/poll", headers=hdr).json()["cosigned"] is True
    dept_client.post("/departments/land/records", json={"b": 2})
    assert w1.post("/witness/poll", headers=hdr).json()["cosigned"] is True

    before = w1.get("/witness/cosigned").json()
    pub_before = w1.get("/witness/pubkey").json()["public_key_hex"]
    assert len(w1.get("/witness/history").json()["history"]) == 2

    # ---- real stop: close the service and dispose the DB engine, drop every reference ----
    w1_app.state.service.close()
    w1_app.state.service.session_factory.kw["bind"].dispose()
    del w1, w1_app

    # ---- real start: brand-new app against the SAME database file and key directory ----
    log_client2 = TestClient(log_app)
    new_app = create_witness_app(
        WitnessSettings(
            witness_id="w1",
            database_url=f"sqlite:///{tmp_path / 'w1.db'}",
            keys_dir=str(tmp_path / "keys"),
            log_url="http://testserver",
            witness_token="wit-secret",
            log_pubkey_hex=log_app.state.service.log_pub.hex(),
            poll_interval=0,
        ),
        log_client=log_client2,
        enable_background_poll=False,
    )
    w1b = TestClient(new_app)

    # Same key (loaded from file, not regenerated) and same stored state
    assert w1b.get("/witness/pubkey").json()["public_key_hex"] == pub_before
    after = w1b.get("/witness/cosigned").json()
    assert after["checkpoint"] == before["checkpoint"]
    assert after["cosignature"] == before["cosignature"]
    assert len(w1b.get("/witness/history").json()["history"]) == 2

    # Polling the unchanged log does not re-cosign or add history
    unchanged = w1b.post("/witness/poll", headers=hdr).json()
    assert unchanged["cosigned"] is True and unchanged["unchanged"] is True
    assert len(w1b.get("/witness/history").json()["history"]) == 2

    # Honest growth resumes from stored state (consistency 5 -> 6 verified against stored root)
    dept_client.post("/departments/rti/records", json={"c": 3})
    grown = w1b.post("/witness/poll", headers=hdr).json()
    assert grown["cosigned"] is True and grown["unchanged"] is False
    assert grown["checkpoint"]["size"] == 6
    assert len(w1b.get("/witness/history").json()["history"]) == 3

    log_priv = log_app.state.service._log_priv
    orig_get = log_client2.get

    def serve(cp):
        def _get(url: str, **kwargs):
            if url == "/log/checkpoint":
                return httpx.Response(200, json=cp, request=httpx.Request("GET", url))
            return orig_get(url, **kwargs)

        return _get

    # Same-size fork after restart is refused
    fork_same = create_checkpoint(
        log="bharat-trust-log", size=6, root=sha256_hex(b"fork-6"), private_key=log_priv, time="2026-12-18T12:00:00Z"
    )
    monkeypatch.setattr(log_client2, "get", serve(fork_same))
    r_same = w1b.post("/witness/poll", headers=hdr).json()
    assert r_same["cosigned"] is False and r_same["reason"] == "SPLIT_VIEW"

    # An OLD size with a DIFFERENT root is never re-cosigned after restart
    fork_old = create_checkpoint(
        log="bharat-trust-log", size=4, root=sha256_hex(b"fork-4"), private_key=log_priv, time="2026-12-18T12:00:01Z"
    )
    monkeypatch.setattr(log_client2, "get", serve(fork_old))
    r_old = w1b.post("/witness/poll", headers=hdr).json()
    assert r_old["cosigned"] is False

    monkeypatch.setattr(log_client2, "get", orig_get)
    history = w1b.get("/witness/history").json()["history"]
    assert len(history) == 3
    assert not any(h["root"] == sha256_hex(b"fork-4") or h["root"] == sha256_hex(b"fork-6") for h in history)
    kinds = sorted(e["kind"] for e in w1b.get("/witness/evidence").json()["evidence"])
    assert kinds == ["LOG_SHRANK", "SPLIT_VIEW"]
    # Still operational on the honest log
    assert w1b.post("/witness/poll", headers=hdr).json()["cosigned"] is True


def test_witness_demo_reset_gated_and_clears_state(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    _, dept_client, w1, _, _, _ = _make_witness_stack(tmp_path)
    hdr = {"Authorization": "Bearer wit-secret"}
    dept_client.post("/departments/revenue/records", json={"certificate_no": "R-1", "annual_income_inr": 100000})
    assert w1.post("/witness/poll", headers=hdr).json()["cosigned"] is True
    assert len(w1.get("/witness/history").json()["history"]) == 1

    # Refused when DEMO_MODE is unset or token is wrong
    monkeypatch.delenv("DEMO_MODE", raising=False)
    monkeypatch.delenv("DEMO_TOKEN", raising=False)
    assert w1.post("/demo/reset").status_code == 403

    monkeypatch.setenv("DEMO_MODE", "true")
    monkeypatch.setenv("DEMO_TOKEN", "demo-secret")
    assert w1.post("/demo/reset", headers={"Authorization": "Bearer wrong"}).status_code == 403

    # Succeeds with valid DEMO_MODE + DEMO_TOKEN and clears witness history cleanly
    res = w1.post("/demo/reset", headers={"Authorization": "Bearer demo-secret"})
    assert res.status_code == 200
    assert res.json() == {"status": "reset", "witness_id": "w1"}
    assert w1.get("/witness/history").json()["history"] == []
    assert w1.get("/witness/evidence").json()["evidence"] == []
    # Re-polling cleanly co-signs without raising SPLIT_VIEW
    poll = w1.post("/witness/poll", headers=hdr).json()
    assert poll["cosigned"] is True and poll["unchanged"] is False
