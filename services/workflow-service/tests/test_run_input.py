"""A run carries an optional input object, stored with the run (scaffold-ogp.11.1.2)."""

from __future__ import annotations

from pathlib import Path

from sqlalchemy.ext.asyncio import create_async_engine

from workflow_service.store_sql import SqlRunStore, create_schema


async def test_run_input_round_trips(tmp_path: Path) -> None:
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'runs.db'}")
    await create_schema(engine)
    store = SqlRunStore(engine)
    await store.create_run("r-1", "research-and-summarize", input={"url": "https://example.com"})
    assert await store.run_input("r-1") == {"url": "https://example.com"}
    await store.create_run("r-2", "research-and-summarize")
    assert await store.run_input("r-2") is None
    await engine.dispose()


class _NoopFanout:
    async def publish(self, event: object) -> None:
        return None


async def test_create_run_api_stores_the_input(tmp_path: Path) -> None:
    import httpx
    from fastapi import FastAPI
    from scaffold_agent.workflow import Workflow

    from workflow_service.api_runs import build_runs_router

    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'api.db'}")
    await create_schema(engine)
    store = SqlRunStore(engine)
    wf = Workflow("research-and-summarize")
    app = FastAPI()
    app.include_router(build_runs_router(store, _NoopFanout(), {wf.name: wf}))
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://t") as client:
        response = await client.post(
            "/runs",
            json={
                "run_id": "r-api",
                "workflow": "research-and-summarize",
                "input": {"url": "https://example.com/a"},
            },
        )
    assert response.status_code == 201
    assert await store.run_input("r-api") == {"url": "https://example.com/a"}
    await engine.dispose()
