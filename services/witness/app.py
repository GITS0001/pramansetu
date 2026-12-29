"""FastAPI application for a Witness co-signing service."""

from __future__ import annotations

import asyncio
import hmac
import os
from contextlib import asynccontextmanager
from typing import Any

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, Query

from services.witness.config import ClockFn, WitnessSettings
from services.witness.db import create_witness_engine, init_witness_db
from services.witness.service import WitnessService


def create_witness_app(
    settings: WitnessSettings | None = None,
    *,
    log_client: httpx.Client | None = None,
    clock: ClockFn | None = None,
    enable_background_poll: bool = True,
) -> FastAPI:
    cfg = settings or WitnessSettings.from_env()
    engine = create_witness_engine(cfg.database_url)
    session_factory = init_witness_db(engine)
    svc = WitnessService(cfg, session_factory, log_client=log_client, clock=clock)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        stop_event = asyncio.Event()
        task: asyncio.Task[None] | None = None

        async def _poll_loop() -> None:
            while not stop_event.is_set():
                try:
                    await asyncio.to_thread(svc.poll_and_cosign)
                except Exception:
                    pass
                try:
                    await asyncio.wait_for(stop_event.wait(), timeout=cfg.poll_interval)
                except asyncio.TimeoutError:
                    continue

        if enable_background_poll and cfg.poll_interval > 0:
            task = asyncio.create_task(_poll_loop())
        yield
        stop_event.set()
        if task is not None:
            task.cancel()
            try:
                await task
            except asyncio.CancelledError:
                pass
        svc.close()

    app = FastAPI(title=f"Pramansetu Witness ({cfg.witness_id})", version="0.1.0", lifespan=lifespan)
    app.state.service = svc

    def require_witness(authorization: str | None = Header(default=None)) -> None:
        if not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Missing Bearer token")
        token = authorization[len("Bearer "):]
        if not hmac.compare_digest(token, cfg.witness_token):
            raise HTTPException(status_code=403, detail="Invalid witness token")

    @app.get("/health")
    def health() -> dict[str, Any]:
        return {"status": "ok", "witness_id": cfg.witness_id, "pubkey": svc.pub.hex()}

    @app.get("/witness/pubkey")
    def pubkey() -> dict[str, Any]:
        return {"witness_id": cfg.witness_id, "public_key_hex": svc.pub.hex()}

    @app.post("/witness/poll", dependencies=[Depends(require_witness)])
    def poll() -> dict[str, Any]:
        return svc.poll_and_cosign()

    @app.get("/witness/cosigned")
    def cosigned() -> dict[str, Any]:
        latest = svc.get_latest_cosigned()
        if latest is None:
            raise HTTPException(status_code=404, detail="No cosigned checkpoint yet")
        return latest

    @app.get("/witness/history")
    def history(limit: int = Query(default=50, ge=1, le=200)) -> dict[str, Any]:
        return {"witness_id": cfg.witness_id, "history": svc.get_history(limit=limit)}

    @app.get("/witness/evidence")
    def evidence() -> dict[str, Any]:
        return {"witness_id": cfg.witness_id, "evidence": svc.get_evidence()}

    @app.post("/demo/reset")
    def demo_reset(authorization: str | None = Header(default=None)) -> dict[str, Any]:
        demo_mode = os.environ.get("DEMO_MODE", "").strip().lower() == "true"
        demo_token = os.environ.get("DEMO_TOKEN", "").strip()
        if not demo_mode or not demo_token or not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=403, detail="DEMO_MODE=true and valid DEMO_TOKEN required")
        token = authorization[len("Bearer "):]
        if not hmac.compare_digest(token, demo_token):
            raise HTTPException(status_code=403, detail="Invalid demo token")
        return svc.reset_state()

    return app


def app() -> FastAPI:
    """ASGI factory for uvicorn --factory services.witness.app:app."""
    return create_witness_app()
