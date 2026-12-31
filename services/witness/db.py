"""Database engine and session helpers for a Witness instance."""

from __future__ import annotations

from sqlalchemy import Engine
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.db import create_service_engine
from services.witness.models import WitnessBase


def create_witness_engine(database_url: str) -> Engine:
    return create_service_engine(database_url)


def init_witness_db(engine: Engine) -> sessionmaker[Session]:
    WitnessBase.metadata.create_all(bind=engine)
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
