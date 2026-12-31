"""Shared SQLAlchemy 2.0 engine helper supporting SQLite and PostgreSQL schemas."""

from __future__ import annotations

import re

from sqlalchemy import Engine, create_engine, event
from sqlalchemy.engine import make_url
from sqlalchemy.pool import StaticPool

_SEARCH_PATH_RE = re.compile(
    r"(?:^|\s)-c\s*search_path=([A-Za-z_][A-Za-z0-9_]*(?:,[A-Za-z_][A-Za-z0-9_]*)*)(?=\s|$)"
)


def _extract_search_path(database_url: str) -> str | None:
    """Return validated comma-separated schema names from URL `options=-csearch_path=...`."""
    url = make_url(database_url)
    options = url.query.get("options")
    if not options or not isinstance(options, str):
        return None
    match = _SEARCH_PATH_RE.search(options)
    return match.group(1) if match else None


def create_service_engine(database_url: str) -> Engine:
    """Create a SQLAlchemy 2.0 engine for SQLite or PostgreSQL (with pooler-safe search_path)."""
    kwargs: dict = {"future": True}
    if database_url.startswith("sqlite"):
        kwargs["connect_args"] = {"check_same_thread": False}
        if ":memory:" in database_url:
            kwargs["poolclass"] = StaticPool
        return create_engine(database_url, **kwargs)

    search_path = _extract_search_path(database_url)
    kwargs["pool_pre_ping"] = True
    engine = create_engine(database_url, **kwargs)
    if search_path is not None:

        @event.listens_for(engine, "connect")
        def _set_search_path(dbapi_connection, _connection_record) -> None:
            prev_autocommit = getattr(dbapi_connection, "autocommit", None)
            if prev_autocommit is not None:
                dbapi_connection.autocommit = True
            try:
                with dbapi_connection.cursor() as cur:
                    cur.execute("SELECT set_config('search_path', %s, false)", (search_path,))
            finally:
                if prev_autocommit is not None:
                    dbapi_connection.autocommit = prev_autocommit

    return engine
