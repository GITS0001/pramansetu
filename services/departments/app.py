"""FastAPI application for the Department issuer service."""

from __future__ import annotations

import hmac
import os
from contextlib import asynccontextmanager
from typing import Any

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from pydantic import BaseModel

from services.departments.config import ClockFn, DepartmentSettings
from services.departments.db import create_dept_engine, init_dept_db
from services.departments.service import DEPARTMENTS, DepartmentError, DepartmentService


class RevokeRequest(BaseModel):
    reason: str = "revoked"


def create_departments_app(
    settings: DepartmentSettings | None = None,
    *,
    log_client: httpx.Client | None = None,
    clock: ClockFn | None = None,
    enrol_on_startup: bool = True,
) -> FastAPI:
    """Create the Department issuer FastAPI application."""
    cfg = settings or DepartmentSettings.from_env()
    engine = create_dept_engine(cfg.database_url)
    session_factory = init_dept_db(engine)
    svc = DepartmentService(cfg, session_factory, log_client=log_client, clock=clock)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        yield
        svc.close()

    app = FastAPI(title="PramanSetu Departments", version="0.1.0", lifespan=lifespan)
    app.state.service = svc

    def require_audit(authorization: str | None = Header(default=None)) -> None:
        if not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Missing Bearer token")
        token = authorization[len("Bearer "):]
        if not hmac.compare_digest(token, cfg.audit_token):
            raise HTTPException(status_code=403, detail="Invalid audit token")

    @app.get("/health")
    def health() -> dict[str, Any]:
        return {"status": "ok", "departments": list(DEPARTMENTS)}

    @app.post("/departments/{dept}/records")
    def issue_record(
        dept: str,
        record: dict[str, Any],
        claimed_date: str | None = Query(default=None),
        authorization: str | None = Header(default=None),
    ) -> dict[str, Any]:
        if claimed_date is not None:
            demo_mode = os.environ.get("DEMO_MODE", "").strip().lower() == "true"
            demo_token = os.environ.get("DEMO_TOKEN", "").strip()
            if not demo_mode or not demo_token or not authorization or not authorization.startswith("Bearer "):
                raise HTTPException(
                    status_code=403,
                    detail="claimed_date override requires DEMO_MODE=true and valid DEMO_TOKEN",
                )
            token = authorization[len("Bearer "):]
            if not hmac.compare_digest(token, demo_token):
                raise HTTPException(status_code=403, detail="Invalid demo token")
        try:
            return svc.issue_record(dept, record, claimed_date=claimed_date)
        except DepartmentError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    @app.post("/departments/{dept}/records/{ref}/correct")
    def correct_record(dept: str, ref: str, record: dict[str, Any]) -> dict[str, Any]:
        try:
            return svc.correct_record(dept, ref, record)
        except DepartmentError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    @app.post("/departments/{dept}/records/{ref}/revoke")
    def revoke_record(dept: str, ref: str, body: RevokeRequest | None = None) -> dict[str, Any]:
        try:
            return svc.revoke_record(dept, ref, reason=body.reason if body else "revoked")
        except DepartmentError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    @app.get("/departments/{dept}/records")
    def list_records(dept: str) -> dict[str, Any]:
        try:
            return {"dept": dept, "records": svc.list_records(dept)}
        except DepartmentError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    @app.get("/departments/{dept}/records/{ref}")
    def get_record(dept: str, ref: str) -> dict[str, Any]:
        try:
            return svc.get_record(dept, ref)
        except DepartmentError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    @app.get("/departments/{dept}/records/{ref}/package")
    def get_package(dept: str, ref: str) -> dict[str, Any]:
        try:
            return svc.rebuild_package(dept, ref)
        except DepartmentError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    @app.get("/departments/{dept}/records/{ref}/qr-payload")
    def get_qr_payload(dept: str, ref: str) -> dict[str, Any]:
        try:
            return svc.build_qr_payload(dept, ref)
        except DepartmentError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    @app.get("/audit/export", dependencies=[Depends(require_audit)])
    def audit_export() -> dict[str, Any]:
        return {"records": svc.audit_export()}

    return app


def app() -> FastAPI:
    """ASGI factory for uvicorn --factory services.departments.app:app."""
    return create_departments_app()
