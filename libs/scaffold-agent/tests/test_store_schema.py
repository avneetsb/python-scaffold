"""SqlRunStore creates its own tables on an empty database (scaffold-xbs).

Rendered services ship no migration files, so the runs store owns its DDL:
the first session against an empty engine must create runs/run_events/
step_claims instead of failing with "no such table".
"""

from __future__ import annotations

import pytest
from scaffold_agent.store_sql import SqlRunStore
from sqlalchemy.ext.asyncio import create_async_engine


@pytest.mark.asyncio
async def test_store_creates_schema_on_empty_database(tmp_path) -> None:  # type: ignore[no-untyped-def]
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'empty.db'}")
    store = SqlRunStore(engine)

    await store.create_run("run-1", "wf")
    runs = await store.list_runs()

    assert [run_id for run_id, _ in runs] == ["run-1"]
    events = await store.events("run-1")
    assert [event.type for event in events] == ["run.created"]


@pytest.mark.asyncio
async def test_ensure_schema_is_idempotent(tmp_path) -> None:  # type: ignore[no-untyped-def]
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'twice.db'}")
    store = SqlRunStore(engine)

    await store.create_run("run-a", "wf")
    await store._ensure_schema()  # second call must not raise on existing tables
    await store.create_run("run-b", "wf")

    assert len(await store.list_runs()) == 2
