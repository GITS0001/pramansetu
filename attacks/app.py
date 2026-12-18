"""FastAPI application for the demo-only attack simulator."""

from __future__ import annotations

import hmac
import sys
from contextlib import asynccontextmanager
from typing import Any

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from pydantic import BaseModel

from attacks.config import AttackSettings
from attacks.service import ATTACK_CATALOG, AttackService


class DeptRefRequest(BaseModel):
    dept: str
    ref: str


class BackdateRequest(BaseModel):
    dept: str


class LogRewriteRequest(BaseModel):
    index: int


class LogShrinkRequest(BaseModel):
    count: int = 1


class ForgeIssuerRequest(BaseModel):
    mode: str


class SplitViewRequest(BaseModel):
    mode: str | None = None


def create_attacks_app(
    settings: AttackSettings | None = None,
    *,
    log_client: httpx.Client | None = None,
    dept_client: httpx.Client | None = None,
    monitor_client: httpx.Client | None = None,
    witness_clients: dict[str, httpx.Client] | None = None,
) -> FastAPI:
    """Create the demo-only attacks FastAPI application (refuses if DEMO_MODE != true)."""
    cfg = settings or AttackSettings.from_env()
    print(
        "\n"
        "====================================================================\n"
        "WARNING: PRAMANSETU DEMO ATTACK SIMULATOR ACTIVE (DEMO_MODE=true)\n"
        "DO NOT EXPOSE OR RUN THIS SERVICE IN ANY PRODUCTION ENVIRONMENT.\n"
        "====================================================================\n",
        file=sys.stderr,
    )
    svc = AttackService(
        cfg,
        log_client=log_client,
        dept_client=dept_client,
        monitor_client=monitor_client,
        witness_clients=witness_clients,
    )

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        yield
        svc.close()

    app = FastAPI(title="PramanSetu Demo Attack Simulator", version="0.1.0", lifespan=lifespan)
    app.state.service = svc

    def require_demo(authorization: str | None = Header(default=None)) -> None:
        if not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Missing Bearer token")
        token = authorization[len("Bearer "):]
        if not hmac.compare_digest(token, cfg.demo_token):
            raise HTTPException(status_code=403, detail="Invalid demo token")

    @app.get("/health")
    def health() -> dict[str, Any]:
        return {"status": "ok", "demo_mode": True}

    @app.get("/attacks/catalog")
    def catalog() -> dict[str, Any]:
        return {"attacks": ATTACK_CATALOG}

    @app.post("/attacks/tamper", dependencies=[Depends(require_demo)])
    def tamper(body: DeptRefRequest) -> dict[str, Any]:
        try:
            return svc.tamper_record(body.dept, body.ref)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.post("/attacks/delete", dependencies=[Depends(require_demo)])
    def delete_rec(body: DeptRefRequest) -> dict[str, Any]:
        try:
            return svc.delete_record(body.dept, body.ref)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.post("/attacks/rollback", dependencies=[Depends(require_demo)])
    def rollback(body: DeptRefRequest) -> dict[str, Any]:
        try:
            return svc.rollback_record(body.dept, body.ref)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/attacks/backdate", dependencies=[Depends(require_demo)])
    def backdate(body: BackdateRequest) -> dict[str, Any]:
        return svc.backdate_record(body.dept)

    @app.post("/attacks/log-rewrite", dependencies=[Depends(require_demo)])
    def log_rewrite(body: LogRewriteRequest) -> dict[str, Any]:
        try:
            return svc.log_rewrite(body.index)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc

    @app.post("/attacks/log-shrink", dependencies=[Depends(require_demo)])
    def log_shrink(body: LogShrinkRequest | None = None) -> dict[str, Any]:
        try:
            return svc.log_shrink(count=body.count if body else 1)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/attacks/split-view", dependencies=[Depends(require_demo)])
    def split_view(body: SplitViewRequest | None = None) -> dict[str, Any]:
        try:
            return svc.split_view(mode=body.mode if body else None)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/attacks/forge-issuer", dependencies=[Depends(require_demo)])
    def forge_issuer(body: ForgeIssuerRequest) -> dict[str, Any]:
        try:
            return svc.forge_issuer(body.mode)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/attacks/compromised-key", dependencies=[Depends(require_demo)])
    def compromised_key(body: BackdateRequest | None = None) -> dict[str, Any]:
        try:
            return svc.compromised_key(dept=body.dept if body else "revenue")
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.get("/demo/compare/{dept}/{ref}", dependencies=[Depends(require_demo)])
    def compare(dept: str, ref: str) -> dict[str, Any]:
        return svc.compare_baseline(dept, ref)

    @app.post("/demo/reset", dependencies=[Depends(require_demo)])
    def reset(confirm: bool = Query(default=False)) -> dict[str, Any]:
        if not confirm:
            raise HTTPException(status_code=400, detail="Pass ?confirm=true to reset demo state")
        return svc.reset_demo()

    return app


def app() -> FastAPI:
    """ASGI factory for uvicorn --factory attacks.app:app."""
    return create_attacks_app()
