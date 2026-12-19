"""The queue readiness check appears only when a producer is configured.

readiness_checks() aggregates one probe per resource the container actually
holds; a service without the queue feature must not advertise a queue check,
and one with a producer must advertise exactly the stream probe.
"""

from __future__ import annotations

import pytest
from scaffold_service.resources import ServiceResources


class _Producer:
    def __init__(self) -> None:
        self.calls = 0

    async def ensure_stream(self, subjects: list[str] | None = None) -> None:
        self.calls += 1

    async def stream_ready(self) -> bool:
        return True


def test_queue_check_present_only_with_producer() -> None:
    assert "queue" not in ServiceResources().readiness_checks()

    with_producer = ServiceResources(producer=_Producer())
    checks = with_producer.readiness_checks()
    assert "queue" in checks
    assert {"database", "cache"} & set(checks) == set()


@pytest.mark.asyncio
async def test_queue_check_passes_when_stream_ready() -> None:
    checks = ServiceResources(producer=_Producer()).readiness_checks()
    assert await checks["queue"]() is True
