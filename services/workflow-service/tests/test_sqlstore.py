"""SqlRunStore: runs, steps and events persisted through SQLAlchemy (scaffold-ogp.4.6.2).

The store implements the same ``RunStore`` contract as the in-memory store, so the same
behaviour is checked against a real SQL database (SQLite, via aiosqlite). Claims are enforced
by a primary key on (run_id, step): two workers racing for one step cannot both insert.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from pathlib import Path

import pytest
from scaffold_agent.store import RunStore
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

from workflow_service.store_sql import SqlRunStore, create_schema


@pytest.fixture
async def engine(tmp_path: Path) -> AsyncIterator[AsyncEngine]:
    engine = create_async_engine(
        f"sqlite+aiosqlite:///{tmp_path / 'runs.db'}", connect_args={"timeout": 30}
    )
    await create_schema(engine)
    yield engine
    await engine.dispose()


@pytest.fixture
def store(engine: AsyncEngine) -> RunStore:
    return SqlRunStore(engine)


async def test_sqlstore_create_run_then_events_round_trip(store: RunStore) -> None:
    await store.create_run("run-1", workflow="summarise")
    events = await store.events("run-1")
    assert [e.type for e in events] == ["run.created"]
    assert events[0].seq == 1
    assert events[0].model_dump()["payload"] == {"workflow": "summarise"}


async def test_sqlstore_duplicate_run_is_refused(store: RunStore) -> None:
    await store.create_run("run-1", workflow="w")
    with pytest.raises(ValueError, match="already exists"):
        await store.create_run("run-1", workflow="w")


async def test_sqlstore_append_event_assigns_contiguous_seq(store: RunStore) -> None:
    await store.create_run("run-1", workflow="w")
    first = await store.append_event("run-1", "token", {"step": "draft", "text": "Hel"})
    second = await store.append_event("run-1", "token", {"step": "draft", "text": "lo"})
    assert (first.seq, second.seq) == (2, 3)
    assert [e.seq for e in await store.events("run-1")] == [1, 2, 3]


async def test_sqlstore_concurrent_claims_have_exactly_one_winner(store: RunStore) -> None:
    await store.create_run("run-1", workflow="w")
    results = await asyncio.gather(
        *(store.claim_step("run-1", "fetch", owner=f"worker-{i}") for i in range(10))
    )
    assert results.count(True) == 1


async def test_sqlstore_only_the_owner_can_complete_and_completed_steps_stay_done(
    store: RunStore,
) -> None:
    await store.create_run("run-1", workflow="w")
    assert await store.claim_step("run-1", "draft", owner="worker-a") is True
    with pytest.raises(PermissionError, match="worker-b"):
        await store.complete_step("run-1", "draft", owner="worker-b")
    await store.complete_step("run-1", "draft", owner="worker-a", prompt_ref="draft/v1@abc")
    assert await store.claim_step("run-1", "draft", owner="worker-c") is False


async def test_sqlstore_release_makes_a_failed_step_claimable_again(store: RunStore) -> None:
    await store.create_run("run-1", workflow="w")
    await store.claim_step("run-1", "publish", owner="worker-a")
    await store.release_step("run-1", "publish", owner="worker-a")
    assert await store.claim_step("run-1", "publish", owner="worker-b") is True


async def test_sqlstore_unknown_run_raises_key_error(store: RunStore) -> None:
    with pytest.raises(KeyError, match="missing-run"):
        await store.events("missing-run")


async def test_sqlstore_runs_survive_a_new_store_instance(engine: AsyncEngine) -> None:
    await SqlRunStore(engine).create_run("run-9", workflow="w")
    await SqlRunStore(engine).append_event("run-9", "token", {"step": "s", "text": "x"})
    events = await SqlRunStore(engine).events("run-9")
    assert [e.seq for e in events] == [1, 2]
