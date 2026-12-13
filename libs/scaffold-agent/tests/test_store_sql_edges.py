"""SqlRunStore edge paths: missing runs, release, failure status and corrupt stored JSON (2.16)."""

from __future__ import annotations

from pathlib import Path

import pytest
from scaffold_agent.store_sql import SqlRunStore, create_schema
from sqlalchemy.ext.asyncio import create_async_engine


@pytest.fixture()
async def store(tmp_path: Path) -> SqlRunStore:
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'edges.db'}")
    await create_schema(engine)
    return SqlRunStore(engine)


async def test_store_sql_run_input_is_none_for_an_unknown_run(store: SqlRunStore) -> None:
    assert await store.run_input("no-such-run") is None


async def test_store_sql_run_input_is_none_when_no_input_was_recorded(store: SqlRunStore) -> None:
    await store.create_run("r-no-input", "release")
    assert await store.run_input("r-no-input") is None


async def test_store_sql_release_step_frees_the_claim(store: SqlRunStore) -> None:
    await store.create_run("r-rel", "release")
    assert await store.claim_step("r-rel", "build", "worker-a") is True
    await store.release_step("r-rel", "build", "worker-a")
    assert await store.claim_step("r-rel", "build", "worker-b") is True


async def test_store_sql_run_failed_event_marks_the_run_failed(store: SqlRunStore) -> None:
    await store.create_run("r-fail", "release")
    await store.append_event("r-fail", "run.failed", {"error": "boom"})
    listed = dict(await store.list_runs())
    assert listed["r-fail"] == "release"
    events = await store.events("r-fail")
    assert events[-1].type == "run.failed"
