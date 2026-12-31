"""Database engine and session helpers for the Department issuer service."""

from __future__ import annotations

from sqlalchemy import Engine
from sqlalchemy.orm import Session, sessionmaker

from pramansetu_core.db import create_service_engine
from services.departments.models import DeptBase


def create_dept_engine(database_url: str) -> Engine:
    """Create a SQLAlchemy 2.0 engine for the Department database."""
    return create_service_engine(database_url)


def init_dept_db(engine: Engine) -> sessionmaker[Session]:
    """Create tables if needed and return a sessionmaker."""
    DeptBase.metadata.create_all(bind=engine)
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
