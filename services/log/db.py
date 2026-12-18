"""Database engine and session helpers for the Trust Log service."""

from __future__ import annotations

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from services.log.models import LogBase


def create_log_engine(database_url: str) -> Engine:
    """Create a SQLAlchemy 2.0 engine for the Trust Log database."""
    kwargs: dict = {"future": True}
    if database_url.startswith("sqlite"):
        kwargs["connect_args"] = {"check_same_thread": False}
        if ":memory:" in database_url:
            kwargs["poolclass"] = StaticPool
    return create_engine(database_url, **kwargs)


def init_log_db(engine: Engine) -> sessionmaker[Session]:
    """Create tables if needed and return a sessionmaker."""
    LogBase.metadata.create_all(bind=engine)
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
