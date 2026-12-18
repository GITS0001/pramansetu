"""SQLAlchemy 2.0 database models for the Trust Log service."""

from __future__ import annotations

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class LogBase(DeclarativeBase):
    """Base declarative class for Trust Log tables."""


class LogEntryRow(LogBase):
    """Append-only log entry row (commitments and metadata only)."""

    __tablename__ = "log_entries"

    idx: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    entry_json: Mapped[str] = mapped_column(Text, nullable=False)
    leaf_hash: Mapped[str] = mapped_column(String(64), nullable=False)


class CheckpointRow(LogBase):
    """Signed Merkle tree checkpoint row."""

    __tablename__ = "checkpoints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    size: Mapped[int] = mapped_column(Integer, nullable=False)
    root: Mapped[str] = mapped_column(String(64), nullable=False)
    time: Mapped[str] = mapped_column(String(32), nullable=False)
    sig_json: Mapped[str] = mapped_column(Text, nullable=False)


class EnrolledKeyRow(LogBase):
    """Cache table of enrolled department public keys derived from logged key events."""

    __tablename__ = "enrolled_keys"

    key_id: Mapped[str] = mapped_column(String(128), primary_key=True)
    dept: Mapped[str] = mapped_column(String(64), nullable=False)
    public_key_hex: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")
    enrolled_index: Mapped[int] = mapped_column(Integer, nullable=False)
    revoked_index: Mapped[int | None] = mapped_column(Integer, nullable=True, default=None)
    compromised_from_index: Mapped[int | None] = mapped_column(Integer, nullable=True, default=None)
    enrolled_at: Mapped[str] = mapped_column(String(32), nullable=False)
