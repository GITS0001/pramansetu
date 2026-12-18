"""Configuration for the Trust Log service."""

from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Callable

from pramansetu_core.crypto import parse_lowercase_hex


@dataclass(frozen=True)
class LogSettings:
    """Environment-driven settings for the Trust Log service."""

    database_url: str
    keys_dir: str
    registrar_pubkey_hex: str
    registrar_key_id: str = "registrar-1"
    log_id: str = "bharat-trust-log"
    checkpoint_every: int = 1

    @classmethod
    def from_env(cls) -> "LogSettings":
        database_url = os.environ.get("DATABASE_URL", "").strip()
        if not database_url:
            raise RuntimeError("DATABASE_URL must be set for the Trust Log service")
        reg_pub = os.environ.get("REGISTRAR_PUBKEY_HEX", "").strip()
        reg_pub_file = os.environ.get("REGISTRAR_PUBKEY_FILE", "").strip()
        if not reg_pub and reg_pub_file:
            p = Path(reg_pub_file)
            if not p.exists():
                raise RuntimeError(f"REGISTRAR_PUBKEY_FILE does not exist: {reg_pub_file}")
            reg_pub = p.read_text(encoding="utf-8").strip()
        if not reg_pub:
            raise RuntimeError("Either REGISTRAR_PUBKEY_HEX or REGISTRAR_PUBKEY_FILE must be set")
        parse_lowercase_hex(reg_pub, expected_bytes=32, name="REGISTRAR_PUBKEY_HEX")

        keys_dir = os.environ.get("KEYS_DIR", "keys").strip() or "keys"
        registrar_key_id = os.environ.get("REGISTRAR_KEY_ID", "registrar-1").strip() or "registrar-1"
        log_id = os.environ.get("LOG_ID", "bharat-trust-log").strip() or "bharat-trust-log"
        checkpoint_every = int(os.environ.get("CHECKPOINT_EVERY", "1"))
        if checkpoint_every < 1:
            raise RuntimeError("CHECKPOINT_EVERY must be >= 1")
        return cls(
            database_url=database_url,
            keys_dir=keys_dir,
            registrar_pubkey_hex=reg_pub,
            registrar_key_id=registrar_key_id,
            log_id=log_id,
            checkpoint_every=checkpoint_every,
        )


ClockFn = Callable[[], datetime]
