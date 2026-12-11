"""Pure run/step state machine: legal transitions are enforced in one place (scaffold-ogp.4.3.1).

A run moves pending -> running, and running may wait for approval and resume, or end. The
three terminal states (succeeded, failed, cancelled) have no exits. This module performs no
IO: stores and workflow engines call ``transition`` so an illegal move cannot happen by accident.
"""

from __future__ import annotations

from enum import StrEnum


class RunState(StrEnum):
    PENDING = "pending"
    RUNNING = "running"
    WAITING_APPROVAL = "waiting_approval"
    SUCCEEDED = "succeeded"
    FAILED = "failed"
    CANCELLED = "cancelled"


class IllegalTransitionError(ValueError):
    """Raised when a run is moved along an edge the state machine does not allow."""


_T = RunState

TRANSITIONS: dict[RunState, frozenset[RunState]] = {
    _T.PENDING: frozenset({_T.RUNNING, _T.CANCELLED}),
    _T.RUNNING: frozenset({_T.WAITING_APPROVAL, _T.SUCCEEDED, _T.FAILED, _T.CANCELLED}),
    _T.WAITING_APPROVAL: frozenset({_T.RUNNING, _T.FAILED, _T.CANCELLED}),
    _T.SUCCEEDED: frozenset(),
    _T.FAILED: frozenset(),
    _T.CANCELLED: frozenset(),
}


def is_terminal(state: RunState) -> bool:
    return not TRANSITIONS[state]


def transition(current: RunState, target: RunState) -> RunState:
    """Return ``target`` if the edge ``current -> target`` is allowed, else raise."""
    if target not in TRANSITIONS[current]:
        raise IllegalTransitionError(f"illegal run transition {current.value} -> {target.value}")
    return target
