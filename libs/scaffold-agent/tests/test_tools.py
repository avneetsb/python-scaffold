"""Typed tool registry with allowlist, timeout and output cap (scaffold-ogp.4.2.1).

Tools declare a pydantic argument model. A run is refused unless the tool is in the
workflow's allowlist; arguments are validated before the handler runs; the handler has a
hard timeout; and its output is capped in bytes.
"""

from __future__ import annotations

import asyncio
from typing import Any

import pytest
from pydantic import BaseModel
from scaffold_agent.tools import (
    ToolArgumentError,
    ToolNotAllowedError,
    ToolRegistry,
    ToolSpec,
    ToolTimeoutError,
)


class EchoArgs(BaseModel):
    text: str
    times: int = 1


class CountingHandler:
    def __init__(self, result: str = "done") -> None:
        self.calls: list[dict[str, Any]] = []
        self.result = result

    async def __call__(self, args: EchoArgs) -> str:
        self.calls.append(args.model_dump())
        return self.result


def _registry(handler: Any, *, timeout: float = 5.0, max_bytes: int = 1024) -> ToolRegistry:
    registry = ToolRegistry()
    registry.register(
        ToolSpec(
            name="echo",
            description="Echo text back.",
            args_model=EchoArgs,
            handler=handler,
            timeout_seconds=timeout,
            max_output_bytes=max_bytes,
        )
    )
    return registry


def test_tools_registry_rejects_duplicate_names() -> None:
    registry = _registry(CountingHandler())
    with pytest.raises(ValueError, match="already registered"):
        registry.register(
            ToolSpec(
                name="echo",
                description="again",
                args_model=EchoArgs,
                handler=CountingHandler(),
                timeout_seconds=1.0,
                max_output_bytes=10,
            )
        )


async def test_tools_run_succeeds_for_an_allowlisted_tool() -> None:
    handler = CountingHandler(result="hello")
    registry = _registry(handler)
    result = await registry.run("echo", {"text": "hi", "times": 2}, allowlist={"echo"})
    assert result.output == "hello"
    assert result.truncated is False
    assert handler.calls == [{"text": "hi", "times": 2}]


async def test_tools_run_refuses_a_tool_outside_the_allowlist() -> None:
    handler = CountingHandler()
    registry = _registry(handler)
    with pytest.raises(ToolNotAllowedError, match="echo"):
        await registry.run("echo", {"text": "hi"}, allowlist={"something_else"})
    assert handler.calls == [], "a refused tool must never run"


async def test_tools_run_rejects_unknown_tool_names() -> None:
    registry = _registry(CountingHandler())
    with pytest.raises(ToolNotAllowedError, match="unknown"):
        await registry.run("nope", {}, allowlist={"nope"})


async def test_tools_run_validates_arguments_before_the_handler() -> None:
    handler = CountingHandler()
    registry = _registry(handler)
    with pytest.raises(ToolArgumentError, match="text"):
        await registry.run("echo", {"times": 3}, allowlist={"echo"})
    with pytest.raises(ToolArgumentError):
        await registry.run("echo", {"text": "hi", "times": "many"}, allowlist={"echo"})
    assert handler.calls == [], "invalid arguments must never reach the handler"


async def test_tools_run_enforces_the_timeout() -> None:
    async def slow(args: EchoArgs) -> str:
        await asyncio.sleep(5)
        return "too late"

    registry = _registry(slow, timeout=0.05)
    with pytest.raises(ToolTimeoutError, match="echo"):
        await registry.run("echo", {"text": "hi"}, allowlist={"echo"})


async def test_tools_run_caps_output_bytes_and_marks_truncation() -> None:
    handler = CountingHandler(result="x" * 500)
    registry = _registry(handler, max_bytes=100)
    result = await registry.run("echo", {"text": "hi"}, allowlist={"echo"})
    assert len(result.output.encode("utf-8")) <= 100
    assert result.truncated is True
