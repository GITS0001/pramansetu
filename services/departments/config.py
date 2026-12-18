"""Configuration for the Department issuer service."""

from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import datetime
from typing import Callable


@dataclass(frozen=True)
class DepartmentSettings:
    """Environment-driven settings for the Department issuer service."""

    database_url: str
    keys_dir: str
    log_url: str
    audit_token: str

    @classmethod
    def from_env(cls) -> "DepartmentSettings":
        database_url = os.environ.get("DATABASE_URL", "").strip()
        if not database_url:
            raise RuntimeError("DATABASE_URL must be set for the Department service")
        audit_token = os.environ.get("AUDIT_TOKEN", "").strip()
        if not audit_token:
            raise RuntimeError("AUDIT_TOKEN must be set (no default allowed)")
        keys_dir = os.environ.get("KEYS_DIR", "keys").strip() or "keys"
        log_url = os.environ.get("LOG_URL", "http://localhost:8001").strip() or "http://localhost:8001"
        return cls(
            database_url=database_url,
            keys_dir=keys_dir,
            log_url=log_url.rstrip("/"),
            audit_token=audit_token,
        )


ClockFn = Callable[[], datetime]
