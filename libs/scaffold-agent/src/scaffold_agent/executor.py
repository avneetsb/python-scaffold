"""Executor with deterministic resume (scaffold-ogp.4.4.2) and persisted step outputs (b2u).

``run_workflow`` reads the run's event history first. Steps that already recorded
``step.succeeded`` are skipped, and their recorded ``output`` values are restored into a
``StepContext``, so a resumed run is deterministic. Each remaining step is claimed, attempted
under its retry policy with a timeout per attempt, then completed with its output recorded in
the log. A step whose attempts are all exhausted releases its claim, records ``run.failed`` and
raises, so a later resume can claim and re-run it. A step held by another worker stops this
pass without raising.

A step may declare a ``ctx`` parameter to receive the ``StepContext``. Steps that declare none
take no arguments, as before.
"""

from __future__ import annotations

import asyncio
import inspect
from collections.abc import Mapping
from dataclasses import dataclass, field
from typing import Any

from scaffold_agent.approval import ApprovalRejectedError, approval_state, request_approval
from scaffold_agent.budget import BudgetExceededError, BudgetGuard
from scaffold_agent.errors import PermanentStepError
from scaffold_agent.store import RunStore
from scaffold_agent.workflow import StepSpec, Workflow


class StepFailedError(RuntimeError):
    def __init__(self, step: str, detail: str) -> None:
        super().__init__(f"step '{step}' failed: {detail}")
        self.step = step
        self.detail = detail


@dataclass(frozen=True)
class StepContext:
    """What a step may read: the run it belongs to and the outputs of steps already done."""

    run_id: str
    outputs: Mapping[str, str] = field(default_factory=dict)
    run_input: Mapping[str, Any] | None = None


@dataclass(frozen=True)
class ExecutionResult:
    executed: tuple[str, ...]
    skipped: tuple[str, ...]
    waiting: tuple[str, ...] = ()


def completed_outputs(history: Any) -> dict[str, str]:
    """Recorded outputs of succeeded steps, keyed by step name."""
    outputs: dict[str, str] = {}
    for event in history:
        if event.type == "step.succeeded" and event.payload.output is not None:
            outputs[event.payload.step] = event.payload.output
    return outputs


async def _call(spec: StepSpec, ctx: StepContext) -> object:
    if "ctx" in inspect.signature(spec.func).parameters:
        return await spec.func(ctx=ctx)
    return await spec.func()


async def attempt_step(spec: StepSpec, ctx: StepContext) -> tuple[str | None, str | None]:
    """Run one step under its retry policy.

    Returns ``(error, output)``: ``error`` is None on success, else the last failure, and
    ``output`` is the step's string result when it returned one.
    """
    last = "no attempt made"
    for _ in range(spec.retries + 1):
        try:
            result = await asyncio.wait_for(_call(spec, ctx), timeout=spec.timeout_seconds)
        except TimeoutError:
            last = f"timed out after {spec.timeout_seconds}s"
        except PermanentStepError:
            raise
        except Exception as exc:  # noqa: BLE001  # any step failure is retried
            last = f"{type(exc).__name__}: {exc}"
        else:
            return None, result if isinstance(result, str) else None
    return last, None


# C901 accepted: approval, budget and retry orchestration is one step state machine;
async def run_workflow(  # noqa: C901
    wf: Workflow,
    store: RunStore,
    run_id: str,
    *,
    owner: str,
    budget: BudgetGuard | None = None,
) -> ExecutionResult:
    try:
        await store.events(run_id)
    except KeyError:
        await store.create_run(run_id, wf.name)

    history = await store.events(run_id)
    done: set[str] = {e.payload.step for e in history if e.type == "step.succeeded"}
    outputs: dict[str, str] = completed_outputs(history)

    executed: list[str] = []
    skipped: list[str] = []
    waiting: list[str] = []
    for name in wf.step_names():
        spec = wf.spec(name)
        if name in done:
            skipped.append(name)
            continue
        missing = [dep for dep in spec.depends_on if dep not in done]
        if missing:
            raise StepFailedError(name, f"dependency '{missing[0]}' is not complete")
        if spec.requires_approval:
            status = approval_state(await store.events(run_id), name)
            if status == "none":
                await request_approval(store, run_id, name)
                waiting.append(name)
                break
            if status == "pending":
                waiting.append(name)
                break
            if status == "rejected":
                await store.append_event(
                    run_id, "run.failed", {"error": f"approval rejected for step '{name}'"}
                )
                raise ApprovalRejectedError(name, "rejected")
        if budget is not None:
            try:
                budget.check()
            except BudgetExceededError as exc:
                await store.append_event(
                    run_id, "run.failed", {"error": f"budget_exceeded: {exc.kind}"}
                )
                raise
            budget.record_step()
        if not await store.claim_step(run_id, name, owner):
            skipped.append(name)
            break
        try:
            error, output = await attempt_step(spec, StepContext(run_id, dict(outputs)))
        except PermanentStepError as exc:
            await store.append_event(
                run_id, "run.failed", {"error": f"step '{name}' failed permanently: {exc}"}
            )
            raise StepFailedError(name, str(exc)) from exc
        if error is not None:
            await store.release_step(run_id, name, owner)
            await store.append_event(
                run_id, "run.failed", {"error": f"step '{name}' failed: {error}"}
            )
            raise StepFailedError(name, error)
        await store.complete_step(run_id, name, owner, output=output)
        if output is not None:
            outputs[name] = output
        executed.append(name)
        done.add(name)
    return ExecutionResult(executed=tuple(executed), skipped=tuple(skipped), waiting=tuple(waiting))
