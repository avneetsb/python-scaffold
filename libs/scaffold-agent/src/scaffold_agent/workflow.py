"""@workflow/@step definition API: plain Python with declared retries, timeout and idempotency
keys (scaffold-ogp.4.4.1).

A ``Workflow`` is a registry of named steps. Declaring a step validates it immediately and
records its metadata; the step function is returned unchanged and never called here. A step
may depend only on steps declared before it, so the graph is acyclic by construction. The
idempotency key template may use only ``{run_id}`` and ``{step}``.
"""

from __future__ import annotations

import string
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any

_KEY_FIELDS = frozenset({"run_id", "step"})


class WorkflowDefinitionError(ValueError):
    """Raised when a workflow or step is declared with an invalid value."""


@dataclass(frozen=True)
class StepSpec:
    name: str
    func: Callable[..., Awaitable[Any]]
    depends_on: tuple[str, ...]
    retries: int
    timeout_seconds: float
    idempotency_key: str | None
    requires_approval: bool = False

    def idempotency_key_for(self, *, run_id: str) -> str:
        template = self.idempotency_key or "{run_id}:{step}"
        return template.format(run_id=run_id, step=self.name)


class Workflow:
    def __init__(self, name: str) -> None:
        self.name = name
        self._specs: dict[str, StepSpec] = {}

    def step(
        self,
        name: str,
        *,
        depends_on: tuple[str, ...] = (),
        retries: int = 0,
        timeout_seconds: float = 30.0,
        idempotency_key: str | None = None,
        requires_approval: bool = False,
    ) -> Callable[[Callable[..., Awaitable[Any]]], Callable[..., Awaitable[Any]]]:
        if name in self._specs:
            raise WorkflowDefinitionError(f"step '{name}' is already defined in '{self.name}'")
        for dependency in depends_on:
            if dependency not in self._specs:
                raise WorkflowDefinitionError(
                    f"step '{name}' depends on unknown step '{dependency}'; "
                    "a step may depend only on steps declared before it"
                )
        if retries < 0:
            raise WorkflowDefinitionError(f"step '{name}': retries must be >= 0, got {retries}")
        if timeout_seconds <= 0:
            raise WorkflowDefinitionError(
                f"step '{name}': timeout_seconds must be > 0, got {timeout_seconds}"
            )
        if idempotency_key is not None:
            _check_key_template(name, idempotency_key)

        def register(func: Callable[..., Awaitable[Any]]) -> Callable[..., Awaitable[Any]]:
            self._specs[name] = StepSpec(
                name=name,
                func=func,
                depends_on=tuple(depends_on),
                retries=retries,
                timeout_seconds=timeout_seconds,
                idempotency_key=idempotency_key,
                requires_approval=requires_approval,
            )
            return func

        return register

    def step_names(self) -> tuple[str, ...]:
        return tuple(self._specs)

    def spec(self, name: str) -> StepSpec:
        try:
            return self._specs[name]
        except KeyError as exc:
            raise KeyError(f"unknown step '{name}' in workflow '{self.name}'") from exc


def _check_key_template(step: str, template: str) -> None:
    for _, field, _, _ in string.Formatter().parse(template):
        if field is None:
            continue
        if field not in _KEY_FIELDS:
            raise WorkflowDefinitionError(
                f"step '{step}': idempotency key placeholder '{{{field}}}' is not allowed; "
                f"use only {sorted(_KEY_FIELDS)}"
            )
