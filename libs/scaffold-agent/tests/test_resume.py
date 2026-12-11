"""Executor with deterministic resume (scaffold-ogp.4.4.2).

After a restart the executor reads the run's event history, skips steps that already
succeeded, and re-runs only the step that did not finish. A step's failed attempts follow its
retry policy, and each attempt has its own timeout.
"""

from __future__ import annotations

import asyncio

import pytest
from scaffold_agent.approval import decide
from scaffold_agent.executor import StepContext, StepFailedError, run_workflow
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow


def _workflow(calls: dict[str, int], *, draft_fails: int = 0, retries: int = 0) -> Workflow:
    wf = Workflow("summarise")
    remaining = {"draft": draft_fails}

    @wf.step("fetch")
    async def fetch() -> None:
        calls["fetch"] = calls.get("fetch", 0) + 1

    @wf.step("draft", depends_on=("fetch",), retries=retries)
    async def draft() -> None:
        calls["draft"] = calls.get("draft", 0) + 1
        if remaining["draft"] > 0:
            remaining["draft"] -= 1
            raise RuntimeError("model overloaded")

    @wf.step("publish", depends_on=("draft",))
    async def publish() -> None:
        calls["publish"] = calls.get("publish", 0) + 1

    return wf


async def test_resume_skips_completed_steps_and_reruns_only_the_failed_one() -> None:
    store = InMemoryRunStore()
    calls: dict[str, int] = {}

    first = _workflow(calls, draft_fails=10)
    with pytest.raises(StepFailedError, match="draft"):
        await run_workflow(first, store, "run-1", owner="worker-a")
    assert calls == {"fetch": 1, "draft": 1}

    # Restart: a fresh executor and a fresh workflow object over the same store.
    calls.clear()
    second = _workflow(calls, draft_fails=0)
    result = await run_workflow(second, store, "run-1", owner="worker-a")

    assert calls == {"draft": 1, "publish": 1}, "fetch must not run again after restart"
    assert result.skipped == ("fetch",)
    assert result.executed == ("draft", "publish")


async def test_resume_retries_a_failing_step_within_its_policy() -> None:
    store = InMemoryRunStore()
    calls: dict[str, int] = {}
    wf = _workflow(calls, draft_fails=1, retries=1)

    result = await run_workflow(wf, store, "run-1", owner="worker-a")

    assert calls["draft"] == 2, "one failure then one retry that succeeds"
    assert result.executed == ("fetch", "draft", "publish")
    succeeded = [e.payload.step for e in await store.events("run-1") if e.type == "step.succeeded"]
    assert succeeded == ["fetch", "draft", "publish"]


async def test_resume_exhausted_retries_record_run_failed_and_raise() -> None:
    store = InMemoryRunStore()
    calls: dict[str, int] = {}
    wf = _workflow(calls, draft_fails=5, retries=1)

    with pytest.raises(StepFailedError) as raised:
        await run_workflow(wf, store, "run-1", owner="worker-a")

    assert raised.value.step == "draft"
    assert calls["draft"] == 2, "retries=1 means two attempts in total"
    types = [e.type for e in await store.events("run-1")]
    assert types[-1] == "run.failed"


async def test_resume_a_timed_out_attempt_counts_as_a_failure() -> None:
    store = InMemoryRunStore()
    wf = Workflow("slow")

    @wf.step("wait", timeout_seconds=0.02, retries=1)
    async def wait() -> None:
        await asyncio.sleep(5)

    with pytest.raises(StepFailedError, match="timed out"):
        await run_workflow(wf, store, "run-1", owner="worker-a")


async def test_resume_a_step_claimed_by_another_worker_is_skipped() -> None:
    store = InMemoryRunStore()
    calls: dict[str, int] = {}
    wf = _workflow(calls)
    await store.create_run("run-1", workflow="summarise")
    assert await store.claim_step("run-1", "fetch", owner="worker-b") is True

    result = await run_workflow(wf, store, "run-1", owner="worker-a")

    assert "fetch" in result.skipped
    assert "fetch" not in calls, "a step held by another worker must not run here"


async def test_resume_steps_observe_their_own_idempotency_key() -> None:
    store = InMemoryRunStore()
    seen: list[str] = []
    wf = Workflow("keys")

    @wf.step("charge", idempotency_key="{run_id}:{step}")
    async def charge() -> None:
        seen.append(wf.spec("charge").idempotency_key_for(run_id="run-9"))

    await run_workflow(wf, store, "run-9", owner="worker-a")
    assert seen == ["run-9:charge"]


async def test_resume_restores_recorded_step_outputs_for_later_steps() -> None:
    store = InMemoryRunStore()
    seen: list[str] = []

    def build(ran: list[str]) -> Workflow:
        wf = Workflow("outputs")

        @wf.step("first")
        async def first() -> str:
            ran.append("first")
            return "produced-by-first"

        @wf.step("second", depends_on=("first",), requires_approval=True)
        async def second(ctx: StepContext) -> None:
            seen.append(ctx.outputs["first"])

        return wf

    await run_workflow(build([]), store, "run-1", owner="worker-a")
    await decide(store, "run-1", "second", approved=True, actor="alice")

    ran: list[str] = []
    result = await run_workflow(build(ran), store, "run-1", owner="worker-a")

    assert ran == [], "a completed step must not run again after restart"
    assert result.executed == ("second",)
    assert seen == ["produced-by-first"]
