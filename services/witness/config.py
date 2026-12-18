"""Configuration for the Witness co-signing service."""

from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Callable

from pramansetu_core.crypto import parse_lowercase_hex


@dataclass(frozen=True)
class WitnessSettings:
    """Environment-driven settings for a Witness instance (e.g. w1, w2)."""

    witness_id: str
    database_url: str
    keys_dir: str
    log_url: str
    witness_token: str
    log_pubkey_hex: str
    poll_interval: int = 10

    @classmethod
    def from_env(cls) -> "WitnessSettings":
        witness_id = os.environ.get("WITNESS_ID", "").strip()
        if not witness_id:
            raise RuntimeError("WITNESS_ID must be set for the Witness service")
        database_url = os.environ.get("DATABASE_URL", "").strip()
        if not database_url:
            raise RuntimeError("DATABASE_URL must be set for the Witness service")
        witness_token = os.environ.get("WITNESS_TOKEN", "").strip()
        if not witness_token:
            raise RuntimeError("WITNESS_TOKEN must be set (no default allowed)")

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

        return cls(
            witness_id=witness_id,
            database_url=database_url,
            keys_dir=os.environ.get("KEYS_DIR", "keys").strip() or "keys",
            log_url=(os.environ.get("LOG_URL", "http://localhost:8001").strip() or "http://localhost:8001").rstrip("/"),
            witness_token=witness_token,
            log_pubkey_hex=log_pubkey_hex,
            poll_interval=int(os.environ.get("POLL_INTERVAL", "10")),
        )


ClockFn = Callable[[], datetime]
