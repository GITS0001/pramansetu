"""Configuration for the independent Monitor service."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Callable

from pramansetu_core.crypto import parse_lowercase_hex


def _parse_kv_map(raw: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for item in raw.split(","):
        item = item.strip()
        if not item or "=" not in item:
            continue
        k, v = item.split("=", 1)
        k, v = k.strip(), v.strip()
        if k and v:
            out[k] = v
    return out


@dataclass(frozen=True)
class MonitorSettings:
    """Environment-driven settings for the Monitor service."""

    database_url: str
    log_url: str
    dept_url: str
    audit_token: str
    monitor_token: str
    log_pubkey_hex: str
    poll_interval: int = 10
    backdate_tolerance_days: int = 1
    audit_sample_max: int = 200
    entry_batch_size: int = 500
    registrar_pubkey_hex: str | None = None
    registrar_key_id: str = "registrar-1"
    witness_urls: dict[str, str] = field(default_factory=dict)
    witness_pubkeys: dict[str, str] = field(default_factory=dict)

    @classmethod
    def from_env(cls) -> "MonitorSettings":
        database_url = os.environ.get("DATABASE_URL", "").strip()
        if not database_url:
            raise RuntimeError("DATABASE_URL must be set for the Monitor service")
        audit_token = os.environ.get("AUDIT_TOKEN", "").strip()
        if not audit_token:
            raise RuntimeError("AUDIT_TOKEN must be set (no default allowed)")
        monitor_token = os.environ.get("MONITOR_TOKEN", "").strip()
        if not monitor_token:
            raise RuntimeError("MONITOR_TOKEN must be set (no default allowed)")

        log_pubkey_hex = os.environ.get("LOG_PUBKEY_HEX", "").strip()
        log_pubkey_file = os.environ.get("LOG_PUBKEY_FILE", "").strip()
        if not log_pubkey_hex and log_pubkey_file:
            p = Path(log_pubkey_file)
            if not p.exists():
                raise RuntimeError(f"LOG_PUBKEY_FILE does not exist: {log_pubkey_file}")
            log_pubkey_hex = p.read_text(encoding="utf-8").strip()
        if not log_pubkey_hex:
            raise RuntimeError("Either LOG_PUBKEY_HEX or LOG_PUBKEY_FILE must be set")
        parse_lowercase_hex(log_pubkey_hex, expected_bytes=32, name="LOG_PUBKEY_HEX")

        log_url = os.environ.get("LOG_URL", "http://localhost:8001").strip() or "http://localhost:8001"
        dept_url = os.environ.get("DEPT_URL", "http://localhost:8002").strip() or "http://localhost:8002"
        poll_interval = int(os.environ.get("POLL_INTERVAL", "10"))
        backdate_tolerance_days = int(os.environ.get("BACKDATE_TOLERANCE_DAYS", "1"))
        audit_sample_max = int(os.environ.get("AUDIT_SAMPLE_MAX", "200"))
        entry_batch_size = int(os.environ.get("ENTRY_BATCH_SIZE", "500"))
        if entry_batch_size < 1:
            raise RuntimeError("ENTRY_BATCH_SIZE must be >= 1")

        witness_urls = _parse_kv_map(os.environ.get("WITNESS_URLS", ""))
        witness_pubkeys = _parse_kv_map(os.environ.get("WITNESS_PUBKEYS", ""))
        witness_pubkey_files = _parse_kv_map(os.environ.get("WITNESS_PUBKEY_FILES", ""))
        for wid, fpath in witness_pubkey_files.items():
            if wid not in witness_pubkeys and Path(fpath).exists():
                witness_pubkeys[wid] = Path(fpath).read_text(encoding="utf-8").strip()
        for wid, pk in witness_pubkeys.items():
            parse_lowercase_hex(pk, expected_bytes=32, name=f"WITNESS_PUBKEYS[{wid}]")

        reg_pub = os.environ.get("REGISTRAR_PUBKEY_HEX", "").strip() or None
        reg_pub_file = os.environ.get("REGISTRAR_PUBKEY_FILE", "").strip()
        if not reg_pub and reg_pub_file and Path(reg_pub_file).exists():
            reg_pub = Path(reg_pub_file).read_text(encoding="utf-8").strip()
        if reg_pub:
            parse_lowercase_hex(reg_pub, expected_bytes=32, name="REGISTRAR_PUBKEY_HEX")
        reg_kid = os.environ.get("REGISTRAR_KEY_ID", "registrar-1").strip() or "registrar-1"

        return cls(
            database_url=database_url,
            log_url=log_url.rstrip("/"),
            dept_url=dept_url.rstrip("/"),
            audit_token=audit_token,
            monitor_token=monitor_token,
            log_pubkey_hex=log_pubkey_hex,
            poll_interval=poll_interval,
            backdate_tolerance_days=backdate_tolerance_days,
            audit_sample_max=audit_sample_max,
            entry_batch_size=entry_batch_size,
            registrar_pubkey_hex=reg_pub,
            registrar_key_id=reg_kid,
            witness_urls={k: v.rstrip("/") for k, v in witness_urls.items()},
            witness_pubkeys=witness_pubkeys,
        )


ClockFn = Callable[[], datetime]
