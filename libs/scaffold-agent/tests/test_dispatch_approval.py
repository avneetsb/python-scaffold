"""A requires_approval step does not run until approved (scaffold-ogp.5.3.2 checkpoint)."""

from __future__ import annotations

import pytest
from scaffold_agent.approval import approval_state, request_approval
from scaffold_agent.approval import decide as decide_approval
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


@pytest.mark.asyncio
async def test_pending_approval_does_not_run_the_step_again() -> None:
    ran: list[str] = []
    wf = Workflow("gated-pending")

    @wf.step("publish", requires_approval=True)
    async def publish() -> None:
        ran.append("publish")

    store = InMemoryRunStore()
    await store.create_run("r-pend", "gated-pending")
    dispatcher = StepDispatcher(wf, store, owner="w1")
    await dispatcher.handle(encode_step_request("r-pend", "publish"))
    await dispatcher.handle(encode_step_request("r-pend", "publish"))
    assert ran == []
    assert approval_state(await store.events("r-pend"), "publish") == "pending"


@pytest.mark.asyncio
async def test_rejected_approval_fails_the_run_without_running_the_step() -> None:
    ran: list[str] = []
    wf = Workflow("gated-reject")

    @wf.step("publish", requires_approval=True)
    async def publish() -> None:
        ran.append("publish")

    store = InMemoryRunStore()
    await store.create_run("r-rej2", "gated-reject")
    await request_approval(store, "r-rej2", "publish")
    await decide_approval(store, "r-rej2", "publish", approved=False, actor="owner")
    await StepDispatcher(wf, store, owner="w1").handle(encode_step_request("r-rej2", "publish"))
    assert ran == []
    failed = [e for e in await store.events("r-rej2") if e.type == "run.failed"]
    assert failed
    assert "rejected" in str(failed[0].payload)
