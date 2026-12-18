"""Tests for docker-compose.yml key and token isolation."""

from __future__ import annotations

from pathlib import Path

from scripts.check_compose_isolation import check_compose_isolation


def test_docker_compose_isolation_passes() -> None:
    compose_path = Path(__file__).resolve().parent.parent.parent / "docker-compose.yml"
    errors = check_compose_isolation(compose_path)
    assert errors == [], f"Compose isolation violations: {errors}"


def test_compose_isolation_catches_rw_pubkeys_and_non_owner(tmp_path: Path) -> None:
    bad_compose = tmp_path / "docker-compose.yml"
    bad_compose.write_text(
        """
services:
  log:
    volumes:
      - ./keys/log:/app/keys
      - ./pubkeys:/app/pubkeys
  monitor:
    environment:
      LOG_PUBKEY_HEX: "aa"
    volumes:
      - ./keys/departments:/app/stolen:ro
""",
        encoding="utf-8",
    )
    errors = check_compose_isolation(bad_compose)
    assert any("log: mounts pubkeys read-write" in e for e in errors)
    assert any("monitor: non-owner container mounts private key dir" in e for e in errors)
    assert any("monitor: missing pinned public-key env var REGISTRAR_PUBKEY_HEX" in e for e in errors)
