"""Run budget guard: steps, tokens, cost and wall-clock (scaffold-ogp.4.4.3).

A runaway loop must stop with ``budget_exceeded``. Each limit is optional (None means no
limit). A workflow's budget overrides the global default field by field, and a field left
unset inherits the default. The guard is checked before every step and LLM call, so a call
that would breach a limit never runs.
"""

from __future__ import annotations

from typing import Any

import pytest
from scaffold_agent.budget import (
    Budget,
    BudgetConfigError,
    BudgetExceededError,
    BudgetGuard,
)
from scaffold_agent.executor import run_workflow
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow


class FakeClock:
    def __init__(self) -> None:
        self.now = 0.0

    def __call__(self) -> float:
        return self.now


def test_budget_within_limits_is_allowed() -> None:
    guard = BudgetGuard(Budget(max_steps=3, max_tokens=100, max_cost_usd=1.0, max_wall_seconds=60))
    guard.check()
    guard.record_step()
    guard.record_tokens(40)
    guard.record_cost(0.25)
    guard.check()


def test_budget_steps_limit_stops_the_next_step() -> None:
    guard = BudgetGuard(Budget(max_steps=2))
    guard.record_step()
    guard.record_step()
    with pytest.raises(BudgetExceededError) as raised:
        guard.check()
    assert raised.value.kind == "steps"


def test_budget_token_limit_is_checked_after_recorded_usage() -> None:
    guard = BudgetGuard(Budget(max_tokens=100))
    guard.record_tokens(100)
    with pytest.raises(BudgetExceededError) as raised:
        guard.check()
    assert raised.value.kind == "tokens"


def test_budget_cost_limit_is_checked_after_recorded_spend() -> None:
    guard = BudgetGuard(Budget(max_cost_usd=0.5))
    guard.record_cost(0.5)
    with pytest.raises(BudgetExceededError) as raised:
        guard.check()
    assert raised.value.kind == "cost"


def test_budget_wall_clock_limit_uses_the_injected_clock() -> None:
    clock = FakeClock()
    guard = BudgetGuard(Budget(max_wall_seconds=10), clock=clock)
    clock.now = 9.9
    guard.check()
    clock.now = 10.0
    with pytest.raises(BudgetExceededError) as raised:
        guard.check()
    assert raised.value.kind == "wall_clock"


def test_budget_unset_limits_never_trip() -> None:
    guard = BudgetGuard(Budget())
    for _ in range(1000):
        guard.record_step()
        guard.record_tokens(10_000)
    guard.check()


def test_budget_workflow_override_wins_field_by_field_over_the_global_default() -> None:
    global_default = Budget(max_steps=50, max_tokens=10_000, max_cost_usd=5.0)
    per_workflow = Budget(max_steps=5)
    resolved = per_workflow.resolve(global_default)
    assert resolved.max_steps == 5
    assert resolved.max_tokens == 10_000
    assert resolved.max_cost_usd == 5.0
    assert resolved.max_wall_seconds is None


@pytest.mark.parametrize(
    "kwargs",
    [
        {"max_steps": -1},
        {"max_tokens": -5},
        {"max_cost_usd": -0.01},
        {"max_wall_seconds": 0},
    ],
)
def test_budget_rejects_invalid_limits(kwargs: dict[str, Any]) -> None:
    with pytest.raises(BudgetConfigError):
        Budget(**kwargs)


async def test_budget_run_stops_with_budget_exceeded_before_the_next_step() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = Workflow("runaway")

    @wf.step("first")
    async def first() -> None:
        ran.append("first")

    @wf.step("second", depends_on=("first",))
    async def second() -> None:
        ran.append("second")

    guard = BudgetGuard(Budget(max_steps=1))
    with pytest.raises(BudgetExceededError, match="steps"):
        await run_workflow(wf, store, "run-1", owner="worker-a", budget=guard)

    assert ran == ["first"], "the second step must never start once the budget is spent"
    last = (await store.events("run-1"))[-1]
    assert last.type == "run.failed"
    assert "budget_exceeded" in last.payload.error
