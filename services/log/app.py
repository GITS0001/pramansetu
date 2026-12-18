"""FastAPI application for the Trust Log service."""

from __future__ import annotations

import hmac
import os
from typing import Any

from fastapi import FastAPI, Header, HTTPException, Query

from services.log.config import ClockFn, LogSettings
from services.log.db import create_log_engine, init_log_db
from services.log.service import LogRejectError, TrustLogService


def create_log_app(
    settings: LogSettings | None = None,
    *,
    clock: ClockFn | None = None,
) -> FastAPI:
    """Create the Trust Log FastAPI application."""
    cfg = settings or LogSettings.from_env()
    engine = create_log_engine(cfg.database_url)
    session_factory = init_log_db(engine)
    svc = TrustLogService(cfg, session_factory, clock=clock)

    app = FastAPI(title="Pramansetu Trust Log", version="0.1.0")
    app.state.service = svc

    @app.get("/health")
    def health() -> dict[str, Any]:
        return {"status": "ok", "tree_size": svc._tree.size, "log_pub": svc.log_pub.hex()}

    @app.post("/log/append")
    def append_entry(entry: dict[str, Any]) -> dict[str, Any]:
        try:
            return svc.append_entry(entry)
        except LogRejectError as exc:
            raise HTTPException(
                status_code=exc.status_code,
                detail={"code": exc.code, "message": exc.message},
            ) from exc

    @app.get("/log/checkpoint")
    def latest_checkpoint() -> dict[str, Any]:
        return svc.get_latest_checkpoint()

    @app.get("/log/checkpoints")
    def list_checkpoints(limit: int = Query(default=20, ge=1, le=200)) -> list[dict[str, Any]]:
        return svc.get_checkpoints(limit=limit)

    @app.get("/log/entry/{index}")
    def get_entry(index: int) -> dict[str, Any]:
        res = svc.get_entry(index)
        if res is None:
            raise HTTPException(status_code=404, detail="Entry not found")
        return res

    @app.get("/log/entries")
    def get_entries(
        start: int = Query(default=0, ge=0),
        end: int | None = Query(default=None, ge=0),
    ) -> list[dict[str, Any]]:
        return svc.get_entries(start=start, end=end)

    @app.get("/log/proof/inclusion")
    def inclusion_proof(
        index: int = Query(ge=0),
        tree_size: int | None = Query(default=None, ge=1),
    ) -> dict[str, Any]:
        try:
            return svc.get_inclusion_proof(index=index, tree_size=tree_size)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.get("/log/proof/consistency")
    def consistency_proof(
        first: int = Query(ge=0),
        second: int = Query(ge=0),
    ) -> dict[str, Any]:
        try:
            return svc.get_consistency_proof(first=first, second=second)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.get("/log/refs/{ref}")
    def ref_history(ref: str) -> dict[str, Any]:
        return {"ref": ref, "entries": svc.get_ref_history(ref)}

    @app.get("/log/keys")
    def list_keys() -> dict[str, Any]:
        return {
            "log_pub": svc.log_pub.hex(),
            "registrar_pub": svc.registrar_pub_hex,
            "keys": svc.list_keys(),
        }

    @app.post("/demo/reload")
    def demo_reload(authorization: str | None = Header(default=None)) -> dict[str, Any]:
        demo_mode = os.environ.get("DEMO_MODE", "").strip().lower() == "true"
        demo_token = os.environ.get("DEMO_TOKEN", "").strip()
        if not demo_mode or not demo_token or not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=403, detail="DEMO_MODE=true and valid DEMO_TOKEN required")
        token = authorization[len("Bearer "):]
        if not hmac.compare_digest(token, demo_token):
            raise HTTPException(status_code=403, detail="Invalid demo token")
        new_size = svc.reload_from_db()
        return {"status": "reloaded", "tree_size": new_size}

    @app.post("/demo/serve-fork")
    def demo_serve_fork(fork_cp: dict[str, Any], authorization: str | None = Header(default=None)) -> dict[str, Any]:
        demo_mode = os.environ.get("DEMO_MODE", "").strip().lower() == "true"
        demo_token = os.environ.get("DEMO_TOKEN", "").strip()
        if not demo_mode or not demo_token or not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=403, detail="DEMO_MODE=true and valid DEMO_TOKEN required")
        token = authorization[len("Bearer "):]
        if not hmac.compare_digest(token, demo_token):
            raise HTTPException(status_code=403, detail="Invalid demo token")
        svc.set_one_shot_fork(fork_cp)
        return {"status": "armed"}

    return app


def app() -> FastAPI:
    """ASGI factory for uvicorn --factory services.log.app:app."""
    return create_log_app()
