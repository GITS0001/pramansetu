"""Database engine and session helpers for the Monitor service."""

from __future__ import annotations

from sqlalchemy import Engine
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.db import create_service_engine
from services.monitor.models import MonitorBase


def create_monitor_engine(database_url: str) -> Engine:
    """Create a SQLAlchemy 2.0 engine for the Monitor database."""
    return create_service_engine(database_url)


def init_monitor_db(engine: Engine) -> sessionmaker[Session]:
    """Create Monitor tables if needed and return a sessionmaker."""
    MonitorBase.metadata.create_all(bind=engine)
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
