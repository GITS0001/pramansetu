"""SQLAlchemy 2.0 models for the independent Monitor evidence store."""

from __future__ import annotations

from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class MonitorBase(DeclarativeBase):
    """Base declarative class for Monitor tables."""


class MonitorCheckpointRow(MonitorBase):
    """Observed log checkpoint (trusted or untrusted evidence)."""

    __tablename__ = "monitor_checkpoints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    size: Mapped[int] = mapped_column(Integer, nullable=False)
    root: Mapped[str] = mapped_column(String(64), nullable=False)
    time: Mapped[str] = mapped_column(String(32), nullable=False)
    sig_json: Mapped[str] = mapped_column(Text, nullable=False)
    trusted: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    observed_at: Mapped[str] = mapped_column(String(32), nullable=False)


class MonitorEntryRow(MonitorBase):
    """Append-only mirrored log entry verified against a trusted baseline."""

    __tablename__ = "monitor_entries"

    idx: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    entry_json: Mapped[str] = mapped_column(Text, nullable=False)
    leaf_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    observed_at: Mapped[str] = mapped_column(String(32), nullable=False)


class AuditObservationRow(MonitorBase):
    """Department audit observation recorded during a poll."""

    __tablename__ = "audit_observations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    poll_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    dept: Mapped[str] = mapped_column(String(64), nullable=False)
    ref: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    present: Mapped[bool] = mapped_column(Boolean, nullable=False)
    computed_commitment: Mapped[str | None] = mapped_column(String(64), nullable=True)
    observed_at: Mapped[str] = mapped_column(String(32), nullable=False)


class AlertRow(MonitorBase):
    """Deduplicated security alert raised by the Monitor."""

    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    kind: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    severity: Mapped[str] = mapped_column(String(32), nullable=False)
    dept: Mapped[str | None] = mapped_column(String(64), nullable=True)
    ref: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    log_index: Mapped[int | None] = mapped_column(Integer, nullable=True)
    checkpoint_size: Mapped[int | None] = mapped_column(Integer, nullable=True)
    details_json: Mapped[str] = mapped_column(Text, nullable=False)
    dedupe_key: Mapped[str] = mapped_column(String(256), nullable=False, unique=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="open")
    first_seen: Mapped[str] = mapped_column(String(32), nullable=False)
    last_seen: Mapped[str] = mapped_column(String(32), nullable=False)
    poll_id: Mapped[int | None] = mapped_column(Integer, nullable=True)


class PollRunRow(MonitorBase):
    """Execution summary of a single monitor poll."""

    __tablename__ = "poll_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    started_at: Mapped[str] = mapped_column(String(32), nullable=False)
    finished_at: Mapped[str] = mapped_column(String(32), nullable=False)
    ok: Mapped[bool] = mapped_column(Boolean, nullable=False)
    new_entries: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    alerts_raised: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
