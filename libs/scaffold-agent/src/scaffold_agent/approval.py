"""Human-approval gate (scaffold-ogp.4.4.4).

Approval is recorded in the run's event log: ``approval.requested`` opens a request and
``approval.decided`` closes it. ``approval_state`` derives the status from the log alone, so
a restarted worker sees exactly what the previous worker saw. Expiry is recorded as a
rejection by ``expire``, and a caller's timeout policy drives it. The store has no clock.
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import Literal

from scaffold_agent.events import RunEvent
from scaffold_agent.store import RunStore

ApprovalStatus = Literal["none", "pending", "approved", "rejected"]


class ApprovalRejectedError(RuntimeError):
    def __init__(self, step: str, outcome: str) -> None:
        super().__init__(f"approval for step '{step}' was {outcome}")
        self.step = step


def approval_state(history: Sequence[RunEvent], step: str) -> ApprovalStatus:
    status: ApprovalStatus = "none"
    for event in history:
        if event.type == "approval.requested" and event.payload.step == step:
            status = "pending"
        elif event.type == "approval.decided" and event.payload.step == step:
            status = "approved" if event.payload.approved else "rejected"
    return status


async def request_approval(
    store: RunStore, run_id: str, step: str, reason: str = "approval required"
) -> None:
    """Open an approval request. Idempotent while one is pending."""
    status = approval_state(await store.events(run_id), step)
    if status == "pending":
        return
    if status != "none":
        raise ValueError(f"approval for step '{step}' is already decided")
    await store.append_event(run_id, "approval.requested", {"step": step, "reason": reason})


async def decide(
    store: RunStore, run_id: str, step: str, *, approved: bool, actor: str
) -> RunEvent:
    status = approval_state(await store.events(run_id), step)
    if status == "none":
        raise ValueError(f"no pending approval for step '{step}'")
    if status != "pending":
        raise ValueError(f"approval for step '{step}' is already decided")
    return await store.append_event(
        run_id, "approval.decided", {"step": step, "approved": approved, "actor": actor}
    )


async def expire(store: RunStore, run_id: str, step: str) -> RunEvent:
    """Timeout policy: an approval that is not decided in time is recorded as a rejection."""
    return await decide(store, run_id, step, approved=False, actor="timeout")
