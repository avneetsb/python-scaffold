"""Typed tool registry with allowlist, timeout and output cap (scaffold-ogp.4.2.1).

Every tool declares a pydantic argument model. A run is refused before anything executes
unless the tool is registered and in the calling workflow's allowlist. Arguments are
validated by pydantic before the handler is called. The handler runs under a hard timeout,
and its output is capped to a byte budget so one tool cannot flood the model's context.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable, Collection
from dataclasses import dataclass
from typing import Any

from pydantic import BaseModel, ValidationError


class ToolNotAllowedError(PermissionError):
    """Raised when a tool is unknown or not in the workflow's allowlist."""


class ToolArgumentError(ValueError):
    """Raised when arguments fail the tool's pydantic schema."""


class ToolTimeoutError(TimeoutError):
    """Raised when a tool handler exceeds its timeout."""


@dataclass(frozen=True)
class ToolSpec:
    name: str
    description: str
    args_model: type[BaseModel]
    handler: Callable[[Any], Awaitable[Any]]
    timeout_seconds: float
    max_output_bytes: int

    def __post_init__(self) -> None:
        if self.timeout_seconds <= 0:
            raise ValueError(f"tool '{self.name}': timeout_seconds must be > 0")
        if self.max_output_bytes < 1:
            raise ValueError(f"tool '{self.name}': max_output_bytes must be >= 1")


@dataclass(frozen=True)
class ToolResult:
    output: str
    truncated: bool


class ToolRegistry:
    def __init__(self) -> None:
        self._specs: dict[str, ToolSpec] = {}

    def register(self, spec: ToolSpec) -> None:
        if spec.name in self._specs:
            raise ValueError(f"tool '{spec.name}' is already registered")
        self._specs[spec.name] = spec

    async def run(
        self,
        name: str,
        args: dict[str, Any],
        *,
        allowlist: Collection[str],
    ) -> ToolResult:
        spec = self._specs.get(name)
        if spec is None:
            raise ToolNotAllowedError(f"unknown tool '{name}'")
        if name not in allowlist:
            raise ToolNotAllowedError(f"tool '{name}' is not in the allowlist for this workflow")
        try:
            parsed = spec.args_model.model_validate(args)
        except ValidationError as exc:
            raise ToolArgumentError(f"invalid arguments for '{name}': {exc}") from exc
        try:
            raw = await asyncio.wait_for(spec.handler(parsed), timeout=spec.timeout_seconds)
        except TimeoutError as exc:
            raise ToolTimeoutError(
                f"tool '{name}' timed out after {spec.timeout_seconds}s"
            ) from exc
        return _cap(str(raw), spec.max_output_bytes)


def _cap(text: str, max_bytes: int) -> ToolResult:
    encoded = text.encode("utf-8")
    if len(encoded) <= max_bytes:
        return ToolResult(output=text, truncated=False)
    # Cut on a byte budget, then drop any partial trailing UTF-8 sequence.
    clipped = encoded[:max_bytes].decode("utf-8", errors="ignore")
    return ToolResult(output=clipped, truncated=True)
