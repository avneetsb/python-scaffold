"""JetStream dispatch adapter: step.requested events with dedupe and a DLQ failure path
(scaffold-ogp.4.4.5).

A step is distributed by publishing a ``step.requested`` event. ``StepDispatcher.handle`` is
the consumer's handler: it claims the step, runs it under the step's retry policy, and records
the outcome. Delivery is at-least-once, so the handler is idempotent: a step already recorded
as succeeded is acked without running, and a step held by another worker is left to that
worker. A transient failure releases the claim and raises, so the consumer naks the message
and the redelivery can re-claim the step.

When a message exhausts its deliveries, the consumer moves it to the DLQ subject.
``dead_letter_handler`` is the subscriber for that subject. It marks the run failed, and only
then does the failure become permanent.
"""

from __future__ import annotations

import json
from collections.abc import Awaitable, Callable

from scaffold_agent.approval import approval_state, request_approval
from scaffold_agent.errors import PermanentStepError
from scaffold_agent.executor import StepContext, StepFailedError, attempt_step, completed_outputs
from scaffold_agent.store import RunStore
from scaffold_agent.workflow import Workflow

_REQUEST = "step.requested"


def encode_step_request(run_id: str, step: str) -> bytes:
    return json.dumps({"type": _REQUEST, "run_id": run_id, "step": step}).encode()


def _decode(data: bytes) -> tuple[str, str]:
    try:
        body = json.loads(data)
    except json.JSONDecodeError as exc:
        raise ValueError(f"malformed {_REQUEST} event: {exc.msg}") from exc
    if not isinstance(body, dict):
        raise ValueError(f"malformed {_REQUEST} event: expected a JSON object")
    if body.get("type") != _REQUEST:
        raise ValueError(f"expected a {_REQUEST} event, got {body.get('type')!r}")
    if "run_id" not in body or "step" not in body:
        raise ValueError(f"malformed {_REQUEST} event: run_id and step are required")
    return str(body["run_id"]), str(body["step"])


class StepDispatcher:
    def __init__(
        self,
        wf: Workflow,
        store: RunStore,
        *,
        owner: str,
        on_ready: Callable[[str, str], Awaitable[None]] | None = None,
    ) -> None:
        self._wf = wf
        self._store = store
        self._owner = owner
        self._on_ready = on_ready

    async def handle(self, data: bytes) -> None:
        run_id, step = _decode(data)
        spec = self._wf.spec(step)
        history = await self._store.events(run_id)
        if any(e.type == "step.succeeded" and e.payload.step == step for e in history):
            return
        if spec.requires_approval:
            status = approval_state(history, step)
            if status == "none":
                await request_approval(self._store, run_id, step)
                return
            if status == "pending":
                return
            if status == "rejected":
                await self._store.append_event(
                    run_id, "run.failed", {"error": f"approval rejected for step '{step}'"}
                )
                return
        if not await self._store.claim_step(run_id, step, self._owner):
            return
        ctx = StepContext(
            run_id,
            completed_outputs(await self._store.events(run_id)),
            run_input=await self._store.run_input(run_id),
        )
        try:
            error, output = await attempt_step(spec, ctx)
        except PermanentStepError as exc:
            await self._store.append_event(
                run_id, "run.failed", {"error": f"step '{step}' failed permanently: {exc}"}
            )
            return
        if error is not None:
            await self._store.release_step(run_id, step, self._owner)
            raise StepFailedError(step, error)
        await self._store.complete_step(run_id, step, self._owner, output=output)
        await self._announce_ready(run_id)

    async def _announce_ready(self, run_id: str) -> None:
        """Announce each step whose dependencies have all succeeded and that has not run yet."""
        if self._on_ready is None:
            return
        history = await self._store.events(run_id)
        done = {e.payload.step for e in history if e.type == "step.succeeded"}
        started = {e.payload.step for e in history if e.type == "step.started"} | done
        for name in self._wf.step_names():
            if name in done or name in started:
                continue
            depends = self._wf.spec(name).depends_on
            if depends and all(dep in done for dep in depends):
                await self._on_ready(run_id, name)


def dead_letter_handler(store: RunStore) -> Callable[[bytes], Awaitable[None]]:
    """Subscriber for the DLQ subject: records the exhausted step and fails its run."""

    async def handle(data: bytes) -> None:
        run_id, step = _decode(data)
        await store.append_event(
            run_id,
            "run.failed",
            {"error": f"dead-lettered step '{step}': message exhausted its deliveries"},
        )

    return handle
