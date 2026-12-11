"""Human-approval step: a workflow can pause for approve/reject and resume (scaffold-ogp.4.4.4).

A step declared with ``requires_approval=True`` is not run until a decision is recorded. The
run pauses in ``waiting`` state and resumes on approval. A rejection, or an expiry (the
timeout policy), fails the run. Decisions are events in the same append-only log.
"""

from __future__ import annotations

from typing import Any

import pytest
from scaffold_agent.approval import (
    ApprovalRejectedError,
    approval_state,
    decide,
    expire,
)
from scaffold_agent.events import ApprovalDecided, parse_event
from scaffold_agent.executor import run_workflow
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow


def _workflow(ran: list[str]) -> Workflow:
    wf = Workflow("release")

    @wf.step("draft")
    async def draft() -> None:
        ran.append("draft")

    @wf.step("publish", depends_on=("draft",), requires_approval=True)
    async def publish() -> None:
        ran.append("publish")

    return wf


async def test_approval_step_pauses_the_run_without_running_the_step() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran)

    result = await run_workflow(wf, store, "run-1", owner="worker-a")

    assert result.waiting == ("publish",)
    assert ran == ["draft"], "the gated step must not run before a decision"
    types = [e.type for e in await store.events("run-1")]
    assert types[-1] == "approval.requested"


async def test_approval_repeated_resume_while_pending_does_not_re_request() -> None:
    store = InMemoryRunStore()
    wf = _workflow([])
    await run_workflow(wf, store, "run-1", owner="worker-a")
    await run_workflow(wf, store, "run-1", owner="worker-a")

    requests = [e for e in await store.events("run-1") if e.type == "approval.requested"]
    assert len(requests) == 1


async def test_approval_approve_resumes_and_runs_the_step_once() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran)
    await run_workflow(wf, store, "run-1", owner="worker-a")

    await decide(store, "run-1", "publish", approved=True, actor="alice")
    result = await run_workflow(wf, store, "run-1", owner="worker-a")

    assert result.executed == ("publish",)
    assert result.waiting == ()
    assert ran == ["draft", "publish"]
    assert (await store.events("run-1"))[-1].type == "step.succeeded"


async def test_approval_reject_fails_the_run_and_never_runs_the_step() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran)
    await run_workflow(wf, store, "run-1", owner="worker-a")

    await decide(store, "run-1", "publish", approved=False, actor="bob")
    with pytest.raises(ApprovalRejectedError, match="publish"):
        await run_workflow(wf, store, "run-1", owner="worker-a")

    assert "publish" not in ran
    assert (await store.events("run-1"))[-1].type == "run.failed"


async def test_approval_expiry_is_a_rejection() -> None:
    store = InMemoryRunStore()
    wf = _workflow([])
    await run_workflow(wf, store, "run-1", owner="worker-a")

    await expire(store, "run-1", "publish")
    with pytest.raises(ApprovalRejectedError):
        await run_workflow(wf, store, "run-1", owner="worker-a")
    decided = [e for e in await store.events("run-1") if e.type == "approval.decided"]
    assert decided[-1].payload.actor == "timeout"


async def test_approval_decision_without_a_pending_request_is_refused() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="release")
    with pytest.raises(ValueError, match="no pending approval"):
        await decide(store, "run-1", "publish", approved=True, actor="alice")


async def test_approval_second_decision_is_refused() -> None:
    store = InMemoryRunStore()
    wf = _workflow([])
    await run_workflow(wf, store, "run-1", owner="worker-a")
    await decide(store, "run-1", "publish", approved=True, actor="alice")
    with pytest.raises(ValueError, match="already decided"):
        await decide(store, "run-1", "publish", approved=False, actor="bob")


async def test_approval_state_reflects_the_log() -> None:
    store = InMemoryRunStore()
    wf = _workflow([])
    await run_workflow(wf, store, "run-1", owner="worker-a")
    assert approval_state(await store.events("run-1"), "publish") == "pending"
    await decide(store, "run-1", "publish", approved=True, actor="alice")
    assert approval_state(await store.events("run-1"), "publish") == "approved"


def test_approval_decided_event_round_trips_through_the_schema() -> None:
    raw: dict[str, Any] = {
        "schema_version": 1,
        "run_id": "run-1",
        "seq": 4,
        "type": "approval.decided",
        "payload": {"step": "publish", "approved": True, "actor": "alice"},
    }
    event = parse_event(raw)
    assert isinstance(event, ApprovalDecided)
    assert event.payload.approved is True
