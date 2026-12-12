"""Approving a gated step re-requests it so the worker runs it (scaffold-ogp.5.3.2 checkpoint)."""

from __future__ import annotations

from pathlib import Path

import httpx
import pytest
from fastapi import FastAPI
from scaffold_agent.approval import request_approval
from scaffold_agent.fanout import RunFanout
from scaffold_agent.workflow import Workflow
from sqlalchemy.ext.asyncio import create_async_engine

from workflow_service.api_runs import build_runs_router
from workflow_service.store_sql import SqlRunStore, create_schema


class _NoopSubscription:
    async def unsubscribe(self) -> None:
        return None


class _NoopBus:
    async def publish(self, subject: str, payload: bytes) -> None:
        return None

    async def subscribe(self, subject: str, callback: object) -> _NoopSubscription:
        return _NoopSubscription()


@pytest.mark.asyncio
async def test_approve_resumes_the_gated_step(tmp_path: Path) -> None:
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'resume.db'}")
    await create_schema(engine)
    store = SqlRunStore(engine)
    wf = Workflow("gated")

    @wf.step("publish", requires_approval=True)
    async def publish() -> None:
        return None

    await store.create_run("r-appr", "gated")
    await request_approval(store, "r-appr", "publish")
    resumed: list[tuple[str, str]] = []

    async def resume(run_id: str, step: str) -> None:
        resumed.append((run_id, step))

    app = FastAPI()
    app.include_router(
        build_runs_router(store, RunFanout(store, _NoopBus()), {wf.name: wf}, resume=resume)
    )
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://t"
    ) as client:
        response = await client.post(
            "/runs/r-appr/approve",
            json={"step": "publish", "approved": True, "actor": "owner"},
        )
    assert response.status_code == 200
    assert resumed == [("r-appr", "publish")]
    await engine.dispose()


@pytest.mark.asyncio
async def test_reject_also_resumes_the_step_so_the_run_fails(tmp_path: Path) -> None:
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'reject.db'}")
    await create_schema(engine)
    store = SqlRunStore(engine)
    wf = Workflow("gated")

    @wf.step("publish", requires_approval=True)
    async def publish() -> None:
        return None

    await store.create_run("r-rej", "gated")
    await request_approval(store, "r-rej", "publish")
    resumed: list[tuple[str, str]] = []

    async def resume(run_id: str, step: str) -> None:
        resumed.append((run_id, step))

    app = FastAPI()
    app.include_router(
        build_runs_router(store, RunFanout(store, _NoopBus()), {wf.name: wf}, resume=resume)
    )
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://t"
    ) as client:
        response = await client.post(
            "/runs/r-rej/approve",
            json={"step": "publish", "approved": False, "actor": "owner"},
        )
    assert response.status_code == 200
    assert resumed == [("r-rej", "publish")]
    await engine.dispose()
