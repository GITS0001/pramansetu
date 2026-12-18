"""Unit tests for compact PSP1 proof package encoding/decoding and qr-payload endpoint."""

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from pramansetu_core.packaging import PackagingError, decode_package, encode_package
from scripts.registrar import enroll_key, load_or_create_registrar_keypair
from scripts.seed_data import GENERATORS
from services.departments.app import create_departments_app
from services.departments.config import DepartmentSettings
from services.log.app import create_log_app
from services.log.config import LogSettings

VECTOR_PATH = Path(__file__).resolve().parents[2] / "shared" / "test_vectors" / "package_encoding.json"


def test_package_encoding_vector_roundtrip() -> None:
    vec = json.loads(VECTOR_PATH.read_text(encoding="utf-8"))
    assert encode_package(vec["package"]) == vec["encoded"]
    assert decode_package(vec["encoded"]) == vec["package"]


@pytest.mark.parametrize(
    "bad_str",
    [
        "",
        "PSP2:abc",
        "PSP1:",
        "PSP1:!!!not-base64!!!",
        "PSP1:AAAA",
    ],
)
def test_decode_package_negative_cases(bad_str: str) -> None:
    with pytest.raises(PackagingError):
        decode_package(bad_str)


def test_qr_payload_endpoint_and_seeded_sizes(tmp_path: Path) -> None:
    keys_dir = str(tmp_path / "keys")
    reg_priv, reg_pub = load_or_create_registrar_keypair(tmp_path / "registrar_keys", pub_out_dir=Path(keys_dir))
    log_app = create_log_app(
        LogSettings(database_url=f"sqlite:///{tmp_path / 'log.db'}", keys_dir=keys_dir, registrar_pubkey_hex=reg_pub.hex())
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
        enrol_on_startup=False,
    )
    for dept, (kid, _priv, pub) in dept_app.state.service._keys.items():
        enroll_key(
            log_client,
            registrar_key_id="registrar-1",
            registrar_priv=reg_priv,
            dept=dept,
            target_key_id=kid,
            target_pub=pub,
        )
    with TestClient(dept_app) as dept_client:
        for dept, gen in GENERATORS.items():
            pkg = dept_client.post(f"/departments/{dept}/records", json=gen(1)).json()
            ref = pkg["entry"]["ref"]
            qr_resp = dept_client.get(f"/departments/{dept}/records/{ref}/qr-payload")
            assert qr_resp.status_code == 200
            qr = qr_resp.json()
            assert qr["payload"].startswith("PSP1:")
            assert qr["size_bytes"] == len(qr["payload"])
            assert qr["fits_in_qr"] is (qr["size_bytes"] <= 1800)
            assert decode_package(qr["payload"]) == pkg
