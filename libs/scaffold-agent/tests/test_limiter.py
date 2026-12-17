"""Global concurrency and RPM/TPM limiter for LLM calls (scaffold-ogp.4.1.4).

Rate tests run on a fake clock whose sleep advances time, so waits are exact and
the suite stays fast. The concurrency test uses real tasks.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

import httpx
import pytest
from scaffold_agent.limiter import Limiter, LimiterConfigError
from scaffold_agent.llm_client import LLMClient, LLMSettings


class FakeClock:
    def __init__(self) -> None:
        self.now = 0.0
        self.slept: list[float] = []

    def __call__(self) -> float:
        return self.now

    async def sleep(self, seconds: float) -> None:
        self.slept.append(seconds)
        self.now += seconds


def _limiter(clock: FakeClock, **kwargs: Any) -> Limiter:
    return Limiter(clock=clock, sleep=clock.sleep, **kwargs)


async def test_limiter_caps_concurrency_at_max_concurrent() -> None:
    limiter = Limiter(max_concurrent=2)
    active = 0
    peak = 0

    async def job() -> None:
        nonlocal active, peak
        async with limiter.acquire():
            active += 1
            peak = max(peak, active)
            await asyncio.sleep(0.01)
            active -= 1

    await asyncio.gather(*(job() for _ in range(6)))
    assert peak == 2


async def test_limiter_rpm_bucket_throttles_after_burst() -> None:
    clock = FakeClock()
    limiter = _limiter(clock, max_concurrent=10, rpm=2)  # burst of 2, then 2 per minute

    async with limiter.acquire():
        pass
    async with limiter.acquire():
        pass
    assert clock.slept == []

    async with limiter.acquire():  # third call must wait 30s for one token at 2/min
        pass
    assert clock.slept == [pytest.approx(30.0)]


async def test_limiter_tpm_bucket_charges_estimated_tokens() -> None:
    clock = FakeClock()
    limiter = _limiter(clock, max_concurrent=10, tpm=100)  # bucket of 100, refills 100/min

    async with limiter.acquire(tokens=80):
        pass
    assert clock.slept == []

    async with limiter.acquire(tokens=80):  # 20 left, needs 80: deficit 60 -> 36s
        pass
    assert clock.slept == [pytest.approx(36.0)]


async def test_limiter_rejects_a_request_larger_than_the_tpm_bucket() -> None:
    limiter = Limiter(max_concurrent=1, tpm=100)
    with pytest.raises(ValueError, match="exceeds the TPM bucket"):
        async with limiter.acquire(tokens=200):
            pass


async def test_limiter_metrics_hook_reports_each_throttled_wait() -> None:
    clock = FakeClock()
    waits: list[float] = []
    limiter = _limiter(clock, max_concurrent=10, rpm=1, on_wait=waits.append)

    async with limiter.acquire():
        pass
    assert waits == []
    async with limiter.acquire():
        pass
    assert waits == [pytest.approx(60.0)]


def test_limiter_from_env_defaults_and_optional_budgets() -> None:
    limiter = Limiter.from_env({})
    assert limiter.max_concurrent == 4
    assert limiter.rpm is None
    assert limiter.tpm is None

    limiter = Limiter.from_env({"LLM_MAX_CONCURRENCY": "8", "LLM_RPM": "120", "LLM_TPM": "90000"})
    assert limiter.max_concurrent == 8
    assert limiter.rpm == 120
    assert limiter.tpm == 90000


@pytest.mark.parametrize(
    "env",
    [
        {"LLM_MAX_CONCURRENCY": "0"},
        {"LLM_MAX_CONCURRENCY": "many"},
        {"LLM_RPM": "-5"},
    ],
)
def test_limiter_from_env_rejects_invalid_values(env: dict[str, str]) -> None:
    with pytest.raises(LimiterConfigError):
        Limiter.from_env(env)


async def test_limiter_client_acquires_before_each_chat_call() -> None:
    seen: list[int] = []

    class RecordingLimiter:
        @asynccontextmanager
        async def acquire(self, tokens: int = 0) -> AsyncIterator[None]:
            seen.append(tokens)
            yield

    client = LLMClient(
        LLMSettings(base_url="http://llm.test/v1", api_key="k", model="m"),
        transport=httpx.MockTransport(
            lambda request: httpx.Response(
                200,
                json={
                    "choices": [{"message": {"content": "ok"}, "finish_reason": "stop"}],
                    "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2},
                },
            )
        ),
        limiter=RecordingLimiter(),
    )
    await client.chat([{"role": "user", "content": "hello there"}], max_tokens=50)
    await client.aclose()

    assert len(seen) == 1
    assert seen[0] > 50, "estimate must include the completion budget max_tokens"
