"""Runs API router contract (scaffold-7xi.9.2).

Harvested from the workflow sample: test_runs_api.py (endpoint and SSE contract,
scaffold-ogp.4.6.3) plus the self-contained start/resume callback tests of
test_run_start.py and test_approve_resume.py (scaffold-ogp.5.3.2), so the lib
router's callback branches are covered here too. Tests drive the router through
httpx's ASGI transport against a real SQLite store and an in-memory core bus,
so the whole path (HTTP -> store -> fanout -> SSE) is exercised.
"""

from __future__ import annotations

import json
from collections.abc import AsyncIterator, Awaitable, Callable
from pathlib import Path

import httpx
import pytest
from fastapi import FastAPI
from scaffold_agent.approval import request_approval
from scaffold_agent.executor import run_workflow
from scaffold_agent.fanout import RunFanout
from scaffold_agent.http import build_runs_router
from scaffold_agent.store_sql import SqlRunStore, create_schema
from scaffold_agent.workflow import Workflow
from scaffold_core.errors import ServiceUnavailableError
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine


class _Subscription:
    def __init__(
        self, bus: _Bus, subject: str, callback: Callable[[bytes], Awaitable[None]]
    ) -> None:
        self._bus = bus
        self._subject = subject
        self._callback = callback

    async def unsubscribe(self) -> None:
        self._bus.subs[self._subject].remove(self._callback)


class _Bus:
    def __init__(self) -> None:
        self.subs: dict[str, list[Callable[[bytes], Awaitable[None]]]] = {}

    async def publish(self, subject: str, payload: bytes) -> None:
        for callback in list(self.subs.get(subject, [])):
            await callback(payload)

    async def subscribe(
        self, subject: str, callback: Callable[[bytes], Awaitable[None]]
    ) -> _Subscription:
        self.subs.setdefault(subject, []).append(callback)
        return _Subscription(self, subject, callback)


def _release() -> Workflow:
    wf = Workflow("release")

    @wf.step("draft")
    async def draft() -> None:
        return None

    @wf.step("publish", depends_on=("draft",), requires_approval=True)
    async def publish() -> None:
        return None

    return wf


@pytest.fixture
async def engine(tmp_path: Path) -> AsyncIterator[AsyncEngine]:
    engine = create_async_engine(
        f"sqlite+aiosqlite:///{tmp_path / 'runs.db'}", connect_args={"timeout": 30}
    )
    await create_schema(engine)
    yield engine
    await engine.dispose()


@pytest.fixture
async def client(engine: AsyncEngine) -> AsyncIterator[httpx.AsyncClient]:
    store = SqlRunStore(engine)
    fanout = RunFanout(store, _Bus())
    app = FastAPI()
    app.include_router(build_runs_router(store, fanout, {"release": _release()}))
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as http:
        yield http


async def test_runs_api_create_lists_and_gets_a_run(client: httpx.AsyncClient) -> None:
    created = await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    assert created.status_code == 201
    assert created.json()["status"] == "running"

    listed = await client.get("/runs")
    assert [r["run_id"] for r in listed.json()["items"]] == ["r1"]
    assert listed.json()["next_cursor"] is None

    fetched = await client.get("/runs/r1")
    assert fetched.status_code == 200
    assert fetched.json()["workflow"] == "release"


async def test_runs_api_unknown_workflow_is_404(client: httpx.AsyncClient) -> None:
    response = await client.post("/runs", json={"workflow": "nope", "run_id": "r1"})
    assert response.status_code == 404


async def test_runs_api_duplicate_run_id_is_409(client: httpx.AsyncClient) -> None:
    await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    response = await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    assert response.status_code == 409


async def test_runs_api_unknown_run_is_404(client: httpx.AsyncClient) -> None:
    assert (await client.get("/runs/missing")).status_code == 404


async def test_runs_api_cancel_is_recorded_and_a_terminal_run_refuses_a_second_cancel(
    client: httpx.AsyncClient,
) -> None:
    await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    cancelled = await client.post("/runs/r1/cancel")
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"
    again = await client.post("/runs/r1/cancel")
    assert again.status_code == 409


async def test_runs_api_approve_resumes_a_paused_run(
    client: httpx.AsyncClient, engine: AsyncEngine
) -> None:
    await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    store = SqlRunStore(engine)
    await run_workflow(_release(), store, "r1", owner="worker-a")
    paused = await client.get("/runs/r1")
    assert paused.json()["status"] == "waiting_approval"

    approved = await client.post(
        "/runs/r1/approve", json={"step": "publish", "approved": True, "actor": "alice"}
    )
    assert approved.status_code == 200
    assert approved.json()["status"] == "running"


async def test_runs_api_approve_without_a_pending_request_is_409(
    client: httpx.AsyncClient,
) -> None:
    await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    response = await client.post(
        "/runs/r1/approve", json={"step": "publish", "approved": True, "actor": "alice"}
    )
    assert response.status_code == 409


async def test_runs_api_events_stream_replays_and_ends_at_a_terminal_event(
    client: httpx.AsyncClient,
) -> None:
    await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    await client.post("/runs/r1/cancel")
    stream = await client.get("/runs/r1/events")
    assert stream.headers["content-type"].startswith("text/event-stream")
    assert "event: run.created" in stream.text
    assert "event: run.cancelled" in stream.text
    data_lines = [line for line in stream.text.splitlines() if line.startswith("data: ")]
    assert json.loads(data_lines[-1][len("data: ") :])["type"] == "run.cancelled"


async def test_runs_api_events_stream_resumes_after_last_event_id(
    client: httpx.AsyncClient,
) -> None:
    await client.post("/runs", json={"workflow": "release", "run_id": "r1"})
    await client.post("/runs/r1/cancel")
    stream = await client.get("/runs/r1/events", headers={"Last-Event-ID": "1"})
    assert "event: run.created" not in stream.text
    assert "event: run.cancelled" in stream.text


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
    app.include_router(
        build_runs_router(store, RunFanout(store, _Bus()), {wf.name: wf}, start=start)
    )
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://t"
    ) as client:
        response = await client.post(
            "/runs", json={"run_id": "r-start", "workflow": "research-and-summarize"}
        )
    assert response.status_code == 201
    assert started == [("r-start", "research-and-summarize")]
    await engine.dispose()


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


class _DeadFanout(RunFanout):
    """A fanout whose publish fails: the queue dependency is down."""

    async def publish(self, event: object) -> None:
        raise OSError("nats down")


async def test_create_run_maps_queue_down_to_service_unavailable(
    engine: AsyncEngine,
) -> None:
    store = SqlRunStore(engine)
    fanout = _DeadFanout(store, _Bus())
    app = FastAPI()
    app.include_router(build_runs_router(store, fanout, {"release": _release()}))
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as http:
        with pytest.raises(ServiceUnavailableError):
            await http.post("/runs", json={"workflow": "release", "run_id": "r1"})
