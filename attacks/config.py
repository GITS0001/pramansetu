"""Configuration for the demo-only attack simulator service."""

from __future__ import annotations

import os
from dataclasses import dataclass, field


def _parse_kv_map(raw: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for item in raw.split(","):
        item = item.strip()
        if not item or "=" not in item:
            continue
        k, v = item.split("=", 1)
        if k.strip() and v.strip():
            out[k.strip()] = v.strip().rstrip("/")
    return out


@dataclass(frozen=True)
class AttackSettings:
    """Environment-driven settings for the demo-only attack simulator."""

    demo_mode: bool
    demo_token: str
    log_database_url: str
    dept_database_url: str
    monitor_database_url: str
    keys_dir: str
    log_url: str
    dept_url: str
    monitor_url: str
    audit_token: str
    monitor_token: str
    dept_keys_dir: str = ""
    registrar_keys_dir: str = "registrar_keys"
    registrar_key_id: str = "registrar-1"
    witness_urls: dict[str, str] = field(default_factory=dict)
    witness_token: str = ""

    @classmethod
    def from_env(cls) -> "AttackSettings":
        demo_mode = os.environ.get("DEMO_MODE", "").strip().lower() == "true"
        if not demo_mode:
            raise RuntimeError("REFUSING TO START: attacks service requires DEMO_MODE=true")
        demo_token = os.environ.get("DEMO_TOKEN", "").strip()
        if not demo_token:
            raise RuntimeError("DEMO_TOKEN must be set (no default allowed)")
        audit_token = os.environ.get("AUDIT_TOKEN", "").strip()
        monitor_token = os.environ.get("MONITOR_TOKEN", "").strip()
        if not audit_token or not monitor_token:
            raise RuntimeError("AUDIT_TOKEN and MONITOR_TOKEN must be set")

        log_db = os.environ.get("LOG_DATABASE_URL", "").strip()
        dept_db = os.environ.get("DEPT_DATABASE_URL", "").strip()
        mon_db = os.environ.get("MONITOR_DATABASE_URL", "").strip()
        if not log_db or not dept_db or not mon_db:
            raise RuntimeError("LOG_DATABASE_URL, DEPT_DATABASE_URL, and MONITOR_DATABASE_URL must be set")

        return cls(
            demo_mode=True,
            demo_token=demo_token,
            log_database_url=log_db,
            dept_database_url=dept_db,
            monitor_database_url=mon_db,
            keys_dir=os.environ.get("KEYS_DIR", "keys").strip() or "keys",
            dept_keys_dir=os.environ.get("DEPT_KEYS_DIR", "").strip(),
            log_url=os.environ.get("LOG_URL", "http://localhost:8001").strip().rstrip("/"),
            dept_url=os.environ.get("DEPT_URL", "http://localhost:8002").strip().rstrip("/"),
            monitor_url=os.environ.get("MONITOR_URL", "http://localhost:8003").strip().rstrip("/"),
            audit_token=audit_token,
            monitor_token=monitor_token,
            registrar_keys_dir=os.environ.get("REGISTRAR_KEYS_DIR", "registrar_keys").strip() or "registrar_keys",
            registrar_key_id=os.environ.get("REGISTRAR_KEY_ID", "registrar-1").strip() or "registrar-1",
            witness_urls=_parse_kv_map(os.environ.get("WITNESS_URLS", "")),
            witness_token=os.environ.get("WITNESS_TOKEN", "").strip(),
        )
