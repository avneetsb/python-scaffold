"""Run budget guard: steps, tokens, cost and wall-clock (scaffold-ogp.4.4.3).

A ``Budget`` declares optional limits (None means unlimited). A workflow's budget overrides
the global default field by field, so a per-workflow ``max_steps`` does not erase the global
token cap. A ``BudgetGuard`` tracks usage for one run and raises ``BudgetExceededError`` from
``check`` once a limit is reached. The executor calls ``check`` before claiming each step, so
a breached budget stops the run before the next step starts.
"""

from __future__ import annotations

import time
from collections.abc import Callable
from dataclasses import dataclass


class BudgetConfigError(ValueError):
    """Raised when a budget limit has an impossible value."""


class BudgetExceededError(RuntimeError):
    """Raised when a run has used up one of its budget limits."""

    def __init__(self, kind: str) -> None:
        super().__init__(f"run budget exceeded: {kind}")
        self.kind = kind


@dataclass(frozen=True)
class Budget:
    max_steps: int | None = None
    max_tokens: int | None = None
    max_cost_usd: float | None = None
    max_wall_seconds: float | None = None

    def __post_init__(self) -> None:
        if self.max_steps is not None and self.max_steps < 0:
            raise BudgetConfigError(f"max_steps must be >= 0, got {self.max_steps}")
        if self.max_tokens is not None and self.max_tokens < 0:
            raise BudgetConfigError(f"max_tokens must be >= 0, got {self.max_tokens}")
        if self.max_cost_usd is not None and self.max_cost_usd < 0:
            raise BudgetConfigError(f"max_cost_usd must be >= 0, got {self.max_cost_usd}")
        if self.max_wall_seconds is not None and self.max_wall_seconds <= 0:
            raise BudgetConfigError(f"max_wall_seconds must be > 0, got {self.max_wall_seconds}")

    def resolve(self, default: Budget) -> Budget:
        """This budget's set fields win; unset fields inherit from ``default``."""
        return Budget(
            max_steps=self.max_steps if self.max_steps is not None else default.max_steps,
            max_tokens=self.max_tokens if self.max_tokens is not None else default.max_tokens,
            max_cost_usd=(
                self.max_cost_usd if self.max_cost_usd is not None else default.max_cost_usd
            ),
            max_wall_seconds=(
                self.max_wall_seconds
                if self.max_wall_seconds is not None
                else default.max_wall_seconds
            ),
        )


class BudgetGuard:
    def __init__(
        self,
        budget: Budget,
        *,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._budget = budget
        self._clock = clock
        self._started = clock()
        self._steps = 0
        self._tokens = 0
        self._cost = 0.0

    def record_step(self) -> None:
        self._steps += 1

    def record_tokens(self, count: int) -> None:
        self._tokens += count

    def record_cost(self, usd: float) -> None:
        self._cost += usd

    def check(self) -> None:
        """Raise BudgetExceededError if a limit is reached. Call before each step or LLM call."""
        b = self._budget
        if b.max_steps is not None and self._steps >= b.max_steps:
            raise BudgetExceededError("steps")
        if b.max_tokens is not None and self._tokens >= b.max_tokens:
            raise BudgetExceededError("tokens")
        if b.max_cost_usd is not None and self._cost >= b.max_cost_usd:
            raise BudgetExceededError("cost")
        if b.max_wall_seconds is not None and self._clock() - self._started >= b.max_wall_seconds:
            raise BudgetExceededError("wall_clock")
