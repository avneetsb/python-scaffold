"""A requires_approval step does not run until approved (scaffold-ogp.5.3.2 checkpoint)."""

from __future__ import annotations

import pytest
from scaffold_agent.approval import approval_state
from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow


@pytest.mark.asyncio
async def test_gated_step_requests_approval_and_does_not_run() -> None:
    ran: list[str] = []
    wf = Workflow("gated")

    @wf.step("publish", requires_approval=True)
    async def publish() -> None:
        ran.append("publish")

    store = InMemoryRunStore()
    await store.create_run("r-gate", "gated")
    await StepDispatcher(wf, store, owner="w1").handle(encode_step_request("r-gate", "publish"))
    assert ran == []
    assert approval_state(await store.events("r-gate"), "publish") == "pending"
