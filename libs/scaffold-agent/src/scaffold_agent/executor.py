"""Executor with deterministic resume (scaffold-ogp.4.4.2).

``run_workflow`` reads the run's event history first. Steps that already recorded
``step.succeeded`` are skipped, so a restart re-runs only the step that did not finish.
Each remaining step is claimed by this worker, then attempted under its retry policy, with
each attempt bounded by its timeout. A step whose attempts are all exhausted releases its
claim, records ``run.failed`` and raises, so a later resume can claim and re-run it. A step
held by another worker stops this pass without raising.

Step outputs are not persisted by this module: a resumed step re-runs from its declared
idempotency key, and values a later step needs are a later bead's concern.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass

from scaffold_agent.approval import ApprovalRejectedError, approval_state, request_approval
from scaffold_agent.budget import BudgetExceededError, BudgetGuard
from scaffold_agent.store import RunStore
from scaffold_agent.workflow import StepSpec, Workflow


class StepFailedError(RuntimeError):
    def __init__(self, step: str, detail: str) -> None:
        super().__init__(f"step '{step}' failed: {detail}")
        self.step = step
        self.detail = detail


@dataclass(frozen=True)
class ExecutionResult:
    executed: tuple[str, ...]
    skipped: tuple[str, ...]
    waiting: tuple[str, ...] = ()


async def attempt_step(spec: StepSpec) -> str | None:
    """Run one step under its retry policy. Return None on success, else the last failure."""
    last = "no attempt made"
    for _ in range(spec.retries + 1):
        try:
            await asyncio.wait_for(spec.func(), timeout=spec.timeout_seconds)
        except TimeoutError:
            last = f"timed out after {spec.timeout_seconds}s"
        except Exception as exc:
            last = f"{type(exc).__name__}: {exc}"
        else:
            return None
    return last


async def run_workflow(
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

    done: set[str] = set()
    for event in await store.events(run_id):
        if event.type == "step.succeeded":
            done.add(event.payload.step)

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
        error = await attempt_step(spec)
        if error is not None:
            await store.release_step(run_id, name, owner)
            await store.append_event(
                run_id, "run.failed", {"error": f"step '{name}' failed: {error}"}
            )
            raise StepFailedError(name, error)
        await store.complete_step(run_id, name, owner)
        executed.append(name)
        done.add(name)
    return ExecutionResult(executed=tuple(executed), skipped=tuple(skipped), waiting=tuple(waiting))
