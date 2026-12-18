"""Integration tests for Trust Log and Department services using in-process ASGI."""

from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from pramansetu_core.crypto import compute_commitment, generate_keypair, generate_salt
from pramansetu_core.entries import build_entry
from pramansetu_core.merkle import verify_consistency
from pramansetu_core.verify import verify_package
from scripts.registrar import enroll_key, load_or_create_registrar_keypair

from services.departments.app import create_departments_app
from services.departments.config import DepartmentSettings
from services.log.app import create_log_app
from services.log.config import LogSettings
from services.log.db import create_log_engine, init_log_db
from services.log.models import CheckpointRow, EnrolledKeyRow, LogEntryRow
from services.log.service import TrustLogService


class StepClock:
    """Deterministic UTC clock that advances by 1 second on each call."""

    def __init__(self) -> None:
        self.current = datetime(2026, 12, 17, 10, 0, 0, tzinfo=timezone.utc)

    def __call__(self) -> datetime:
        val = self.current
        self.current += timedelta(seconds=1)
        return val


def _make_stack(tmp_path: Path, db_suffix: str = "1"):
    keys_dir = str(tmp_path / "keys")
    reg_priv, reg_pub = load_or_create_registrar_keypair(tmp_path / "registrar_keys", pub_out_dir=Path(keys_dir))
    clock = StepClock()
    log_db_url = f"sqlite:///{tmp_path / f'log_{db_suffix}.db'}"
    dept_db_url = f"sqlite:///{tmp_path / f'dept_{db_suffix}.db'}"

    log_settings = LogSettings(
        database_url=log_db_url,
        keys_dir=keys_dir,
        registrar_pubkey_hex=reg_pub.hex(),
        checkpoint_every=1,
    )
    log_app = create_log_app(log_settings, clock=clock)
    log_httpx = TestClient(log_app)

    dept_settings = DepartmentSettings(
        database_url=dept_db_url,
        keys_dir=keys_dir,
        log_url="http://testserver",
        audit_token="test-audit-secret-token",
    )
    dept_app = create_departments_app(
        dept_settings,
        log_client=log_httpx,
        clock=clock,
        enrol_on_startup=False,
    )
    for dept, (kid, _priv, pub) in dept_app.state.service._keys.items():
        enroll_key(
            log_httpx,
            registrar_key_id="registrar-1",
            registrar_priv=reg_priv,
            dept=dept,
            target_key_id=kid,
            target_pub=pub,
        )
    return log_app, dept_app, log_settings, dept_settings, clock


def test_tokens_required_on_startup(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "sqlite:///:memory:")
    monkeypatch.delenv("REGISTRAR_PUBKEY_HEX", raising=False)
    monkeypatch.delenv("REGISTRAR_PUBKEY_FILE", raising=False)
    monkeypatch.delenv("AUDIT_TOKEN", raising=False)

    with pytest.raises(RuntimeError, match="REGISTRAR_PUBKEY"):
        LogSettings.from_env()

    with pytest.raises(RuntimeError, match="AUDIT_TOKEN"):
        DepartmentSettings.from_env()


def test_1_issue_all_three_departments_and_verify_with_trusted_keys(tmp_path: Path) -> None:
    log_app, dept_app, _, _, _ = _make_stack(tmp_path)
    with TestClient(log_app) as log_client, TestClient(dept_app) as dept_client:
        keys_resp = log_client.get("/log/keys")
        assert keys_resp.status_code == 200
        keys_body = keys_resp.json()
        trusted_log_pub = keys_body["log_pub"]
        trusted_issuer_pubs = {
            k["key_id"]: k["public_key_hex"] for k in keys_body["keys"]
        }
        assert set(trusted_issuer_pubs.keys()) == {"revenue-key-1", "land-key-1", "rti-key-1"}

        samples = {
            "revenue": {"certificate_no": "REV-101", "holder": "Synthetic Citizen A", "income": 300000},
            "land": {"parcel_id": "LND-202", "holder": "Synthetic Citizen B", "area_sq_m": 450},
            "rti": {"application_no": "RTI-303", "requester": "Synthetic Citizen C", "pages": 12},
        }
        for dept, rec in samples.items():
            resp = dept_client.post(f"/departments/{dept}/records", json=rec)
            assert resp.status_code == 200, resp.text
            pkg = resp.json()
            verdict = verify_package(
                pkg,
                trusted_log_pub=trusted_log_pub,
                trusted_issuer_pubs=trusted_issuer_pubs,
            )
            assert verdict["valid"] is True
            assert verdict["keys_verified"] is True
            assert verdict["checks"]["keys_trusted"] is True


def test_2_correction_chain_and_log_rejections(tmp_path: Path) -> None:
    log_app, dept_app, _, _, _ = _make_stack(tmp_path)
    with TestClient(log_app) as log_client, TestClient(dept_app) as dept_client:
        r1 = dept_client.post("/departments/revenue/records", json={"v": 1}).json()
        ref = r1["entry"]["ref"]

        r2 = dept_client.post(f"/departments/revenue/records/{ref}/correct", json={"v": 2})
        assert r2.status_code == 200
        assert r2.json()["entry"]["version"] == 2
        assert r2.json()["entry"]["prev_version"] == 1
        assert r2.json()["entry"]["kind"] == "correct"

        r3 = dept_client.post(
            f"/departments/revenue/records/{ref}/revoke",
            json={"reason": "clerical error"},
        )
        assert r3.status_code == 200
        assert r3.json()["entry"]["version"] == 3
        assert r3.json()["entry"]["kind"] == "revoke"

        # History via /log/refs/{ref}
        hist = log_client.get(f"/log/refs/{ref}").json()["entries"]
        assert [e["version"] for e in hist] == [1, 2, 3]
        assert [e["kind"] for e in hist] == ["issue", "correct", "revoke"]

        # Nothing accepted after revoke (via department or direct log append)
        after = dept_client.post(f"/departments/revenue/records/{ref}/correct", json={"v": 4})
        assert after.status_code == 409

        # Direct log append checks for after_revoke, version_gap, duplicate_version
        dept_svc = dept_app.state.service
        key_id, priv, _ = dept_svc._keys["revenue"]
        c = compute_commitment({"v": 4}, generate_salt())
        after_entry = build_entry(
            commitment=c, dept="revenue", key_id=key_id, ref=ref,
            version=4, claimed_date="2026-12-17", kind="correct", prev_version=3, private_key=priv,
        )
        resp_after = log_client.post("/log/append", json=after_entry)
        assert resp_after.status_code == 409
        assert resp_after.json()["detail"]["code"] == "after_revoke"

        # Active ref for version_gap and duplicate_version
        active_pkg = dept_client.post("/departments/land/records", json={"plot": 1}).json()
        active_ref = active_pkg["entry"]["ref"]
        l_key_id, l_priv, _ = dept_svc._keys["land"]

        dup_entry = build_entry(
            commitment=c, dept="land", key_id=l_key_id, ref=active_ref,
            version=1, claimed_date="2026-12-17", kind="correct", prev_version=1, private_key=l_priv,
        )
        resp_dup = log_client.post("/log/append", json=dup_entry)
        assert resp_dup.status_code == 409
        assert resp_dup.json()["detail"]["code"] == "duplicate_version"

        gap_entry = build_entry(
            commitment=c, dept="land", key_id=l_key_id, ref=active_ref,
            version=3, claimed_date="2026-12-17", kind="correct", prev_version=1, private_key=l_priv,
        )
        resp_gap = log_client.post("/log/append", json=gap_entry)
        assert resp_gap.status_code == 409
        assert resp_gap.json()["detail"]["code"] == "version_gap"


def test_3_log_rejections_unknown_key_bad_sig_malformed_extra_fields(tmp_path: Path) -> None:
    log_app, dept_app, _, _, _ = _make_stack(tmp_path)
    with TestClient(log_app) as log_client, TestClient(dept_app) as dept_client:
        dept_svc = dept_app.state.service
        key_id, priv, _ = dept_svc._keys["rti"]
        c = compute_commitment({"x": 1}, generate_salt())

        # Unknown key
        _, rand_priv = generate_keypair()
        unknown = build_entry(
            commitment=c, dept="rti", key_id="nonexistent-key", ref="rti-0001",
            version=1, claimed_date="2026-12-17", kind="issue", prev_version=None, private_key=rand_priv,
        )
        r = log_client.post("/log/append", json=unknown)
        assert r.status_code == 404
        assert r.json()["detail"]["code"] == "unknown_key"

        # Bad signature
        valid = build_entry(
            commitment=c, dept="rti", key_id=key_id, ref="rti-0002",
            version=1, claimed_date="2026-12-17", kind="issue", prev_version=None, private_key=priv,
        )
        bad_sig = dict(valid, sig="00" * 64)
        r = log_client.post("/log/append", json=bad_sig)
        assert r.status_code == 400
        assert r.json()["detail"]["code"] == "bad_signature"

        # Extra fields (additionalProperties: false)
        extra = dict(valid, extra_field="forbidden")
        r = log_client.post("/log/append", json=extra)
        assert r.status_code == 422
        assert r.json()["detail"]["code"] == "malformed_entry"

        # Malformed entry (uppercase commitment)
        malformed = dict(valid, commitment=valid["commitment"].upper())
        r = log_client.post("/log/append", json=malformed)
        assert r.status_code == 422
        assert r.json()["detail"]["code"] == "malformed_entry"


def test_4_consistency_proofs_across_checkpoints(tmp_path: Path) -> None:
    log_app, dept_app, _, _, _ = _make_stack(tmp_path)
    with TestClient(log_app) as log_client, TestClient(dept_app) as dept_client:
        checkpoints = []
        for i in range(6):
            pkg = dept_client.post("/departments/revenue/records", json={"seq": i}).json()
            checkpoints.append(pkg["checkpoint"])

        for first_cp, second_cp in [(checkpoints[0], checkpoints[2]), (checkpoints[1], checkpoints[5]), (checkpoints[3], checkpoints[5])]:
            resp = log_client.get(
                "/log/proof/consistency",
                params={"first": first_cp["size"], "second": second_cp["size"]},
            )
            assert resp.status_code == 200
            data = resp.json()
            proof = [bytes.fromhex(p) for p in data["proof"]]
            assert verify_consistency(
                first_cp["size"],
                second_cp["size"],
                bytes.fromhex(first_cp["root"]),
                bytes.fromhex(second_cp["root"]),
                proof,
            )


def test_5_privacy_log_db_and_public_endpoints_contain_no_records_or_salts(tmp_path: Path) -> None:
    log_app, dept_app, log_settings, _, _ = _make_stack(tmp_path)
    secret_marker = "SYNTHETIC_SECRET_CITIZEN_NAME_98765"
    with TestClient(log_app) as log_client, TestClient(dept_app) as dept_client:
        pkg = dept_client.post(
            "/departments/revenue/records",
            json={"holder": secret_marker, "income": 555000},
        ).json()
        salt_hex = pkg["salt"]
        ref = pkg["entry"]["ref"]

        # Check all public endpoints
        public_payloads = [
            log_client.get("/log/checkpoint").text,
            log_client.get("/log/checkpoints").text,
            log_client.get("/log/entry/0").text,
            log_client.get("/log/entries").text,
            log_client.get(f"/log/refs/{ref}").text,
            log_client.get("/log/keys").text,
        ]
        for body in public_payloads:
            assert secret_marker not in body
            assert salt_hex not in body

        # Check raw Log DB rows
        with log_app.state.service.session_factory() as session:
            for row in session.execute(select(LogEntryRow)).scalars().all():
                assert secret_marker not in row.entry_json
                assert salt_hex not in row.entry_json
            for cp in session.execute(select(CheckpointRow)).scalars().all():
                assert secret_marker not in cp.sig_json
                assert salt_hex not in cp.sig_json
            for k in session.execute(select(EnrolledKeyRow)).scalars().all():
                assert secret_marker not in k.public_key_hex
                assert salt_hex not in k.public_key_hex


def test_6_restart_integrity_passes_clean_and_fails_on_tampered_log_row(tmp_path: Path) -> None:
    log_app, dept_app, log_settings, _, clock = _make_stack(tmp_path)
    with TestClient(dept_app) as dept_client:
        dept_client.post("/departments/land/records", json={"parcel": "P-1"})
        dept_client.post("/departments/land/records", json={"parcel": "P-2"})

    # Clean restart succeeds (3 key_enroll + 2 records = 5)
    restarted_app = create_log_app(log_settings, clock=clock)
    assert restarted_app.state.service._tree.size == 5

    # Tamper a stored log row directly in DB
    engine = create_log_engine(log_settings.database_url)
    session_factory = init_log_db(engine)
    with session_factory() as session:
        row = session.get(LogEntryRow, 0)
        assert row is not None
        tampered = json.loads(row.entry_json)
        tampered["claimed_date"] = "1999-01-01"
        row.entry_json = json.dumps(tampered)
        session.commit()

    with pytest.raises(RuntimeError, match="Startup integrity check failed"):
        TrustLogService(log_settings, session_factory, clock=clock)


def test_7_audit_export_requires_token_and_matches_issued_records(tmp_path: Path) -> None:
    log_app, dept_app, _, dept_settings, _ = _make_stack(tmp_path)
    with TestClient(log_app) as _log, TestClient(dept_app) as dept_client:
        p1 = dept_client.post("/departments/revenue/records", json={"a": 1}).json()
        p2 = dept_client.post("/departments/rti/records", json={"b": 2}).json()

        # Unauthorized without token or with wrong token
        assert dept_client.get("/audit/export").status_code == 401
        assert (
            dept_client.get("/audit/export", headers={"Authorization": "Bearer wrong"}).status_code
            == 403
        )

        export = dept_client.get(
            "/audit/export",
            headers={"Authorization": f"Bearer {dept_settings.audit_token}"},
        )
        assert export.status_code == 200
        records = export.json()["records"]
        assert len(records) == 2
        assert records[0]["salt"] == p1["salt"]
        assert records[0]["log_index"] == p1["index"]
        assert records[1]["salt"] == p2["salt"]
        assert records[1]["log_index"] == p2["index"]
