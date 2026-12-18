"""SQLAlchemy 2.0 database models for the Department issuer service."""

from __future__ import annotations

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class DeptBase(DeclarativeBase):
    """Base declarative class for Department tables."""


class DepartmentRecordRow(DeptBase):
    """Plain department record table (no triggers, intentionally attackable in demos)."""

    __tablename__ = "department_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    dept: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    ref: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    record_json: Mapped[str] = mapped_column(Text, nullable=False)
    salt_hex: Mapped[str] = mapped_column(String(32), nullable=False)
    commitment: Mapped[str] = mapped_column(String(64), nullable=False)
    entry_json: Mapped[str] = mapped_column(Text, nullable=False)
    log_index: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")
    created_at: Mapped[str] = mapped_column(String(32), nullable=False)
