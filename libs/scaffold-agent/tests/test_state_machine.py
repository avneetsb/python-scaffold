"""Pure run/step state machine: legal transitions are enforced in one place (scaffold-ogp.4.3.1).

States: pending, running, waiting_approval, succeeded, failed, cancelled. The machine is
pure (no IO); every store and workflow must move a run through ``transition`` so an illegal
move cannot happen by accident.
"""

from __future__ import annotations

import itertools

import pytest
from scaffold_agent.state_machine import (
    TRANSITIONS,
    IllegalTransitionError,
    RunState,
    is_terminal,
    transition,
)

ALL_PAIRS = list(itertools.product(RunState, RunState))


def test_state_machine_declares_exactly_the_six_states() -> None:
    assert {state.value for state in RunState} == {
        "pending",
        "running",
        "waiting_approval",
        "succeeded",
        "failed",
        "cancelled",
    }


@pytest.mark.parametrize(("current", "target"), ALL_PAIRS)
def test_state_machine_allows_exactly_the_declared_transitions(
    current: RunState, target: RunState
) -> None:
    allowed = target in TRANSITIONS[current]
    if allowed:
        assert transition(current, target) is target
    else:
        with pytest.raises(IllegalTransitionError):
            transition(current, target)


@pytest.mark.parametrize("terminal", [RunState.SUCCEEDED, RunState.FAILED, RunState.CANCELLED])
def test_state_machine_terminal_states_have_no_exits(terminal: RunState) -> None:
    assert TRANSITIONS[terminal] == frozenset()
    assert is_terminal(terminal) is True
    for target in RunState:
        with pytest.raises(IllegalTransitionError):
            transition(terminal, target)


def test_state_machine_refuses_a_self_transition() -> None:
    for state in RunState:
        with pytest.raises(IllegalTransitionError):
            transition(state, state)


def test_state_machine_pending_cannot_skip_to_succeeded() -> None:
    with pytest.raises(IllegalTransitionError, match=r"pending.*succeeded"):
        transition(RunState.PENDING, RunState.SUCCEEDED)


def test_state_machine_approval_round_trip_is_legal() -> None:
    state = transition(RunState.PENDING, RunState.RUNNING)
    state = transition(state, RunState.WAITING_APPROVAL)
    state = transition(state, RunState.RUNNING)
    assert state is RunState.RUNNING
    assert is_terminal(state) is False


def test_state_machine_rejected_approval_ends_the_run() -> None:
    state = transition(RunState.RUNNING, RunState.WAITING_APPROVAL)
    assert transition(state, RunState.CANCELLED) is RunState.CANCELLED
