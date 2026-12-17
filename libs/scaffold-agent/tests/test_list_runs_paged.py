"""Paged runs list: keyset pages at most two SQL statements per page (scaffold-7xi.3.1).

E1 in docs/PERFORMANCE.md measured p95 3488.4 ms because the list route called _view per
run — one events query per run. These tests pin the replacement: a SQLAlchemy listener
counts every statement a page request issues (at most two: the run page plus one batched
event fetch), and walking pages proves the keyset order, the cursor round-trip and the
terminal None. Counting uses engine.sync_engine's before_cursor_execute.
"""

from __future__ import annotations

from collections.abc import AsyncIterator, Iterator
from pathlib import Path
from typing import Any

import httpx
import pytest
from fastapi import FastAPI
from scaffold_agent.fanout import RunFanout
from scaffold_agent.http import build_runs_router
from scaffold_agent.store_sql import SqlRunStore, create_schema
from scaffold_agent.workflow import Workflow
from scaffold_service.pagination import encode_cursor
from sqlalchemy import event
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine


class _Subscription:
    async def unsubscribe(self) -> None:
        return None


class _Bus:
    """In-memory core bus fake — the list route never publishes or follows."""

    def __init__(self) -> None:
        self.subs: dict[str, list[Any]] = {}

    async def publish(self, subject: str, payload: bytes) -> None:
        return None

    async def subscribe(self, subject: str, callback: Any) -> _Subscription:
        return _Subscription()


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
        f"sqlite+aiosqlite:///{tmp_path / 'paged.db'}", connect_args={"timeout": 30}
    )
    await create_schema(engine)
    yield engine
    await engine.dispose()


@pytest.fixture
async def client(engine: AsyncEngine) -> AsyncIterator[httpx.AsyncClient]:
    store = SqlRunStore(engine)
    app = FastAPI()
    app.include_router(build_runs_router(store, RunFanout(store, _Bus()), {"release": _release()}))
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as http:
        yield http


@pytest.fixture
def statements(engine: AsyncEngine) -> Iterator[list[str]]:
    recorded: list[str] = []

    def _count(conn: Any, cursor: Any, statement: str, *_rest: Any) -> None:
        recorded.append(statement)

    event.listen(engine.sync_engine, "before_cursor_execute", _count)
    yield recorded
    event.remove(engine.sync_engine, "before_cursor_execute", _count)


async def _seed(store: SqlRunStore, count: int) -> list[str]:
    ids = [f"r{i:02d}" for i in range(1, count + 1)]
    for run_id in ids:
        await store.create_run(run_id, workflow="release")
    return ids


async def test_one_page_costs_at_most_two_statements(
    client: httpx.AsyncClient, engine: AsyncEngine, statements: list[str]
) -> None:
    store = SqlRunStore(engine)
    await _seed(store, 5)
    # Warm the client's own store instance first: its schema DDL must not
    # land in the measured window (scaffold-xbs makes the store self-provisioning).
    await client.get("/runs", params={"limit": 1})
    statements.clear()  # seeding wrote; only the page request is measured

    response = await client.get("/runs", params={"limit": 3})

    assert response.status_code == 200
    body = response.json()
    assert [item["run_id"] for item in body["items"]] == ["r01", "r02", "r03"]
    assert body["next_cursor"] is not None
    assert len(statements) <= 2, statements


async def test_walking_two_pages_covers_every_run_once(
    client: httpx.AsyncClient, engine: AsyncEngine, statements: list[str]
) -> None:
    store = SqlRunStore(engine)
    seeded = await _seed(store, 5)

    first = (await client.get("/runs", params={"limit": 2})).json()
    assert [item["run_id"] for item in first["items"]] == ["r01", "r02"]
    second = (await client.get("/runs", params={"limit": 2, "cursor": first["next_cursor"]})).json()
    assert [item["run_id"] for item in second["items"]] == ["r03", "r04"]
    third = (await client.get("/runs", params={"limit": 2, "cursor": second["next_cursor"]})).json()
    assert [item["run_id"] for item in third["items"]] == ["r05"]
    assert third["next_cursor"] is None

    walked = [item["run_id"] for page in (first, second, third) for item in page["items"]]
    assert walked == seeded

    statements.clear()
    await client.get("/runs", params={"limit": 2, "cursor": second["next_cursor"]})
    assert len(statements) <= 2, statements


async def test_derived_status_survives_the_batched_fetch(
    client: httpx.AsyncClient, engine: AsyncEngine
) -> None:
    store = SqlRunStore(engine)
    await store.create_run("r-live", workflow="release")
    await store.append_event("r-live", "run.cancelled", {"reason": "cancelled by client"})

    body = (await client.get("/runs")).json()

    statuses = {item["run_id"]: item["status"] for item in body["items"]}
    assert statuses == {"r-live": "cancelled"}


async def test_malformed_cursor_is_a_400(client: httpx.AsyncClient) -> None:
    response = await client.get("/runs", params={"cursor": "!!!not-base64!!!"})
    assert response.status_code == 400


async def test_cursor_without_a_run_id_is_a_400(client: httpx.AsyncClient) -> None:
    foreign = encode_cursor({"other": 1})
    response = await client.get("/runs", params={"cursor": foreign})
    assert response.status_code == 400


async def test_default_page_holds_every_run_under_the_limit(
    client: httpx.AsyncClient, engine: AsyncEngine
) -> None:
    store = SqlRunStore(engine)
    await _seed(store, 3)

    body = (await client.get("/runs")).json()

    assert len(body["items"]) == 3
    assert body["next_cursor"] is None


async def test_empty_page_short_circuits_the_batched_fetch(
    client: httpx.AsyncClient, engine: AsyncEngine, statements: list[str]
) -> None:
    """A cursor past the last run yields an empty page: only the runs query may execute.

    This pins the events_for short-circuit — without it the batched fetch would spend a
    statement on an empty IN-list, and the coverage ratchet would flag the untested branch.
    """
    store = SqlRunStore(engine)
    await _seed(store, 1)
    past_the_end = encode_cursor({"run_id": "r99"})

    body = (await client.get("/runs", params={"cursor": past_the_end})).json()
    assert body == {"items": [], "next_cursor": None}

    statements.clear()
    await client.get("/runs", params={"cursor": past_the_end})
    assert len(statements) == 1, statements
