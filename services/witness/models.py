"""SQLAlchemy 2.0 models for a Witness instance."""

from __future__ import annotations

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class WitnessBase(DeclarativeBase):
    """Base declarative class for Witness tables."""


class WitnessCheckpointRow(WitnessBase):
    """Cosigned checkpoint stored by this witness."""

    __tablename__ = "witness_checkpoints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    size: Mapped[int] = mapped_column(Integer, nullable=False)
    root: Mapped[str] = mapped_column(String(64), nullable=False)
    time: Mapped[str] = mapped_column(String(32), nullable=False)
    checkpoint_json: Mapped[str] = mapped_column(Text, nullable=False)
    cosig_json: Mapped[str] = mapped_column(Text, nullable=False)
    observed_at: Mapped[str] = mapped_column(String(32), nullable=False)


class WitnessEvidenceRow(WitnessBase):
    """Equivocation / inconsistency evidence preserved by this witness."""

    __tablename__ = "witness_evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    kind: Mapped[str] = mapped_column(String(64), nullable=False)
    details_json: Mapped[str] = mapped_column(Text, nullable=False)
    observed_at: Mapped[str] = mapped_column(String(32), nullable=False)
