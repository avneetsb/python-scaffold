"""A completed step announces the steps that became ready (scaffold-ogp.5.3.2 checkpoint)."""

from __future__ import annotations

import pytest
from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow


@pytest.mark.asyncio
async def test_completing_fetch_announces_summarize() -> None:
    wf = Workflow("pipeline")

    @wf.step("fetch")
    async def fetch() -> str:
        return "page"

    @wf.step("summarize", depends_on=("fetch",))
    async def summarize() -> str:
        return "summary"

    store = InMemoryRunStore()
    await store.create_run("r-succ", "pipeline")
    ready: list[tuple[str, str]] = []

    async def on_ready(run_id: str, step: str) -> None:
        ready.append((run_id, step))

    dispatcher = StepDispatcher(wf, store, owner="w1", on_ready=on_ready)
    await dispatcher.handle(encode_step_request("r-succ", "fetch"))
    assert ready == [("r-succ", "summarize")]
