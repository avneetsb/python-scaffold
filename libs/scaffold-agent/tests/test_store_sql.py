"""SqlRunStore: runs, ordered events, step claims and the run-scoped errors (scaffold-7xi.9.1)."""

from __future__ import annotations

from pathlib import Path

import pytest
from scaffold_agent.store_sql import SqlRunStore, create_schema
from sqlalchemy.ext.asyncio import create_async_engine


@pytest.fixture()
async def store(tmp_path: Path) -> SqlRunStore:
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'store.db'}")
    await create_schema(engine)
    return SqlRunStore(engine)


async def test_store_sql_create_run_records_input_and_first_event(store: SqlRunStore) -> None:
    await store.create_run("r-1", "release", {"version": "1.2"})
    assert await store.run_input("r-1") == {"version": "1.2"}
    events = await store.events("r-1")
    assert [event.type for event in events] == ["run.created"]
    assert [runs for runs in await store.list_runs()] == [("r-1", "release")]


async def test_store_sql_duplicate_run_is_rejected(store: SqlRunStore) -> None:
    await store.create_run("r-2", "release")
    with pytest.raises(ValueError, match="already exists"):
        await store.create_run("r-2", "release")


async def test_store_sql_events_are_sequenced_in_order(store: SqlRunStore) -> None:
    await store.create_run("r-3", "release")
    first = await store.append_event("r-3", "step.started", {"step": "a"})
    second = await store.append_event("r-3", "step.started", {"step": "b"})
    assert (first.seq, second.seq) == (2, 3)
    assert [event.seq for event in await store.events("r-3")] == [1, 2, 3]


async def test_store_sql_second_claim_on_a_step_loses(store: SqlRunStore) -> None:
    await store.create_run("r-4", "release")
    assert await store.claim_step("r-4", "build", "worker-a") is True
    assert await store.claim_step("r-4", "build", "worker-b") is False


async def test_store_sql_only_the_owner_can_complete_or_release(store: SqlRunStore) -> None:
    await store.create_run("r-5", "release")
    await store.claim_step("r-5", "build", "worker-a")
    with pytest.raises(PermissionError):
        await store.complete_step("r-5", "build", "worker-b")
    done = await store.complete_step("r-5", "build", "worker-a", output="ok")
    assert done.type == "step.succeeded"
    with pytest.raises(PermissionError):
        await store.release_step("r-5", "missing", "worker-a")


async def test_store_sql_unknown_run_raises_key_error(store: SqlRunStore) -> None:
    with pytest.raises(KeyError, match="unknown run"):
        await store.events("no-such-run")
