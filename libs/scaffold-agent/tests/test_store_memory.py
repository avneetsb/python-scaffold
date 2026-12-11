"""RunStore protocol with an in-memory implementation (scaffold-ogp.4.3.3).

The engine is written against the ``RunStore`` protocol, so it can be tested without a
database. A step is claimed by one owner at a time, which stops two workers from running it
twice, and only the owner may complete it. The Postgres implementation comes later and must
pass these same contracts.
"""

from __future__ import annotations

import asyncio

import pytest
from scaffold_agent.store import InMemoryRunStore, RunStore


async def test_store_memory_create_run_appends_run_created_at_seq_one() -> None:
    store: RunStore = InMemoryRunStore()
    await store.create_run("run-1", workflow="summarise")
    events = await store.events("run-1")
    assert [e.type for e in events] == ["run.created"]
    assert events[0].seq == 1


async def test_store_memory_duplicate_run_is_refused() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    with pytest.raises(ValueError, match="already exists"):
        await store.create_run("run-1", workflow="w")


async def test_store_memory_append_event_assigns_contiguous_seq() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    first = await store.append_event("run-1", "token", {"step": "draft", "text": "Hel"})
    second = await store.append_event("run-1", "token", {"step": "draft", "text": "lo"})
    assert (first.seq, second.seq) == (2, 3)


async def test_store_memory_claim_step_is_granted_to_one_owner_only() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    assert await store.claim_step("run-1", "fetch", owner="worker-a") is True
    assert await store.claim_step("run-1", "fetch", owner="worker-b") is False


async def test_store_memory_concurrent_claims_have_exactly_one_winner() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    results = await asyncio.gather(
        *(store.claim_step("run-1", "fetch", owner=f"worker-{i}") for i in range(20))
    )
    assert results.count(True) == 1


async def test_store_memory_claim_records_step_started() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    await store.claim_step("run-1", "fetch", owner="worker-a")
    types = [e.type for e in await store.events("run-1")]
    assert types == ["run.created", "step.started"]


async def test_store_memory_only_the_owner_can_complete_a_step() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    await store.claim_step("run-1", "fetch", owner="worker-a")
    with pytest.raises(PermissionError, match="worker-b"):
        await store.complete_step("run-1", "fetch", owner="worker-b")


async def test_store_memory_complete_step_records_success_with_prompt_ref() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    await store.claim_step("run-1", "draft", owner="worker-a")
    await store.complete_step("run-1", "draft", owner="worker-a", prompt_ref="draft/v1@abc123")
    last = (await store.events("run-1"))[-1]
    assert last.type == "step.succeeded"
    assert last.payload.prompt_ref == "draft/v1@abc123"


async def test_store_memory_a_completed_step_cannot_be_claimed_again() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="w")
    await store.claim_step("run-1", "draft", owner="worker-a")
    await store.complete_step("run-1", "draft", owner="worker-a")
    assert await store.claim_step("run-1", "draft", owner="worker-b") is False


async def test_store_memory_unknown_run_raises_key_error() -> None:
    store = InMemoryRunStore()
    with pytest.raises(KeyError, match="missing-run"):
        await store.events("missing-run")


async def test_store_memory_runs_are_isolated_from_each_other() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-a", workflow="w")
    await store.create_run("run-b", workflow="w")
    assert await store.claim_step("run-a", "fetch", owner="worker-a") is True
    assert await store.claim_step("run-b", "fetch", owner="worker-b") is True
    assert [e.type for e in await store.events("run-b")] == ["run.created", "step.started"]
