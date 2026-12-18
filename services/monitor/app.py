"""FastAPI application for the independent Monitor service."""

from __future__ import annotations

import asyncio
import hmac
from contextlib import asynccontextmanager
from typing import Any

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from pydantic import BaseModel

from services.monitor.config import ClockFn, MonitorSettings
from services.monitor.db import create_monitor_engine, init_monitor_db
from services.monitor.service import MonitorService


class CompareHeadsRequest(BaseModel):
    head_a: dict[str, Any]
    head_b: dict[str, Any]


def create_monitor_app(
    settings: MonitorSettings | None = None,
    *,
    log_client: httpx.Client | None = None,
    dept_client: httpx.Client | None = None,
    witness_clients: dict[str, httpx.Client] | None = None,
    clock: ClockFn | None = None,
    enable_background_poll: bool = True,
) -> FastAPI:
    """Create the Monitor FastAPI application."""
    cfg = settings or MonitorSettings.from_env()
    engine = create_monitor_engine(cfg.database_url)
    session_factory = init_monitor_db(engine)
    svc = MonitorService(
        cfg,
        session_factory,
        log_client=log_client,
        dept_client=dept_client,
        witness_clients=witness_clients,
        clock=clock,
    )

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        stop_event = asyncio.Event()
        task: asyncio.Task[None] | None = None

        async def _poll_loop() -> None:
            while not stop_event.is_set():
                try:
                    await asyncio.to_thread(svc.run_poll)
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

    app = FastAPI(title="PramanSetu Monitor", version="0.1.0", lifespan=lifespan)
    app.state.service = svc

    def require_monitor(authorization: str | None = Header(default=None)) -> None:
        if not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Missing Bearer token")
        token = authorization[len("Bearer "):]
        if not hmac.compare_digest(token, cfg.monitor_token):
            raise HTTPException(status_code=403, detail="Invalid monitor token")

    @app.get("/health")
    def health() -> dict[str, Any]:
        return {"status": "ok", "pinned_log_pub": svc.pinned_log_pub_hex}

    @app.post("/monitor/poll", dependencies=[Depends(require_monitor)])
    def trigger_poll() -> dict[str, Any]:
        return svc.run_poll()

    @app.get("/monitor/status")
    def status() -> dict[str, Any]:
        return svc.get_status()

    @app.get("/monitor/stats")
    def stats() -> dict[str, Any]:
        return svc.get_stats()

    @app.get("/monitor/alerts")
    def list_alerts(
        status: str | None = Query(default=None),
        kind: str | None = Query(default=None),
        limit: int = Query(default=100, ge=1, le=500),
    ) -> dict[str, Any]:
        return {"alerts": svc.list_alerts(status=status, kind=kind, limit=limit)}

    @app.get("/monitor/alerts/{alert_id}")
    def get_alert(alert_id: int) -> dict[str, Any]:
        alert = svc.get_alert(alert_id)
        if alert is None:
            raise HTTPException(status_code=404, detail="Alert not found")
        return alert

    @app.post("/monitor/alerts/{alert_id}/ack")
    def ack_alert(alert_id: int) -> dict[str, Any]:
        alert = svc.ack_alert(alert_id)
        if alert is None:
            raise HTTPException(status_code=404, detail="Alert not found")
        return alert

    @app.get("/monitor/checkpoints")
    def list_checkpoints(limit: int = Query(default=50, ge=1, le=200)) -> dict[str, Any]:
        return {"checkpoints": svc.list_checkpoints(limit=limit)}

    @app.post("/monitor/heads/compare")
    def compare_heads(body: CompareHeadsRequest) -> dict[str, Any]:
        try:
            return svc.compare_heads(body.head_a, body.head_b)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    return app


def app() -> FastAPI:
    """ASGI factory for uvicorn --factory services.monitor.app:app."""
    return create_monitor_app()
