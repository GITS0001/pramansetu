"""Database engine and session helpers for the Trust Log service."""

from __future__ import annotations

from sqlalchemy import Engine
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.db import create_service_engine
from services.log.models import LogBase


def create_log_engine(database_url: str) -> Engine:
    """Create a SQLAlchemy 2.0 engine for the Trust Log database."""
    return create_service_engine(database_url)


def init_log_db(engine: Engine) -> sessionmaker[Session]:
    """Create tables if needed and return a sessionmaker."""
    LogBase.metadata.create_all(bind=engine)
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
