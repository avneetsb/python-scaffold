"""assert_loop_not_blocked: blocking calls inside async handlers fail tests (scaffold-ogp.7.1.4)."""

from __future__ import annotations

import asyncio
import time

import pytest
from scaffold_service.testing import assert_loop_not_blocked


async def test_loop_lag_passes_for_async_handler() -> None:
    async def handler() -> str:
        await asyncio.sleep(0.2)
        return "ok"

    assert await assert_loop_not_blocked(handler) == "ok"


async def test_loop_lag_flags_blocking_handler() -> None:
    async def handler() -> None:
        time.sleep(0.2)  # noqa: ASYNC251 -- deliberately blocks the loop

    with pytest.raises(AssertionError, match="event loop blocked"):
        await assert_loop_not_blocked(handler, max_lag_s=0.05)


async def test_loop_lag_flags_blocking_handler_that_never_yields() -> None:
    async def handler() -> None:
        deadline = time.perf_counter() + 0.2
        while time.perf_counter() < deadline:  # busy loop, no await point
            pass

    with pytest.raises(AssertionError, match="event loop blocked"):
        await assert_loop_not_blocked(handler, max_lag_s=0.05)
