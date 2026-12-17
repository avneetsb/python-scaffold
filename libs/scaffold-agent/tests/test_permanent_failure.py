"""A permanent step failure is not retried and fails its run at once (scaffold-ogp.11.1.3)."""

from __future__ import annotations

import pytest
from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.errors import PermanentStepError
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow


@pytest.mark.asyncio
async def test_permanent_error_fails_the_run_without_retry() -> None:
    calls: list[int] = []
    wf = Workflow("refuse")

    @wf.step("fetch", retries=3)
    async def fetch() -> None:
        calls.append(1)
        raise PermanentStepError("host resolves to a private address")

    store = InMemoryRunStore()
    await store.create_run("r-perm", "refuse")
    await StepDispatcher(wf, store, owner="w1").handle(encode_step_request("r-perm", "fetch"))
    assert len(calls) == 1
    failed = [e for e in await store.events("r-perm") if e.type == "run.failed"]
    assert failed
    assert "private address" in str(failed[0].payload)
