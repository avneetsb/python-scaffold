"""Creating a run starts its root steps (scaffold-ogp.5.3.2 checkpoint: runs never dispatched)."""

from __future__ import annotations

from pathlib import Path

import httpx
import pytest
from fastapi import FastAPI
from scaffold_agent.workflow import Workflow
from sqlalchemy.ext.asyncio import create_async_engine

from workflow_service.api_runs import build_runs_router
from workflow_service.store_sql import SqlRunStore, create_schema


class _NoopFanout:
    async def publish(self, event: object) -> None:
        return None


@pytest.mark.asyncio
async def test_create_run_starts_the_root_steps(tmp_path: Path) -> None:
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'start.db'}")
    await create_schema(engine)
    store = SqlRunStore(engine)
    wf = Workflow("research-and-summarize")

    @wf.step("fetch")
    async def fetch() -> None:
        return None

    @wf.step("summarize", depends_on=("fetch",))
    async def summarize() -> None:
        return None

    started: list[tuple[str, str]] = []

    async def start(run_id: str, workflow: str) -> None:
        started.append((run_id, workflow))

    app = FastAPI()
    app.include_router(build_runs_router(store, _NoopFanout(), {wf.name: wf}, start=start))
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://t"
    ) as client:
        response = await client.post(
            "/runs", json={"run_id": "r-start", "workflow": "research-and-summarize"}
        )
    assert response.status_code == 201
    assert started == [("r-start", "research-and-summarize")]
    await engine.dispose()
