"""run_idempotent maps a dead cache to ServiceUnavailableError (503).

A generated service must degrade to problem details when its cache is down,
not leak the raw client error as a 500 (scaffold-7xi.7.11 fault drill).
"""

from __future__ import annotations

from typing import Any

import pytest
from scaffold_core.errors import ServiceUnavailableError
from scaffold_service.idempotency import run_idempotent


class _DeadCache:
    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> Any:
        raise ConnectionError("redis down")

    async def get_json(self, key: str) -> Any:
        raise ConnectionError("redis down")

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        raise ConnectionError("redis down")

    async def delete(self, *keys: str) -> int:
        raise ConnectionError("redis down")


@pytest.mark.asyncio
async def test_dead_cache_maps_to_service_unavailable() -> None:
    async def produce() -> dict[str, bool]:
        return {"ok": True}

    with pytest.raises(ServiceUnavailableError) as excinfo:
        await run_idempotent(_DeadCache(), "k1", "fp", produce, ttl=30.0)

    assert excinfo.value.http_status == 503


class _DeadGetCache:
    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> bool:
        return False  # reservation lost: the read path runs and must degrade

    async def get_json(self, key: str) -> Any:
        raise ConnectionError("redis down")

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        raise ConnectionError("redis down")

    async def delete(self, *keys: str) -> int:
        raise ConnectionError("redis down")


class _DeadFinalSetCache:
    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> bool:
        return True

    async def get_json(self, key: str) -> Any:
        return None

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        raise ConnectionError("redis down")

    async def delete(self, *keys: str) -> int:
        raise ConnectionError("redis down")


@pytest.mark.asyncio
async def test_dead_cache_on_read_maps_to_service_unavailable() -> None:
    async def produce() -> dict[str, bool]:
        return {"ok": True}

    with pytest.raises(ServiceUnavailableError) as excinfo:
        await run_idempotent(_DeadGetCache(), "k2", "fp", produce, ttl=30.0)

    assert excinfo.value.http_status == 503


@pytest.mark.asyncio
async def test_dead_cache_on_final_store_maps_to_service_unavailable() -> None:
    async def produce() -> dict[str, bool]:
        return {"ok": True}

    with pytest.raises(ServiceUnavailableError) as excinfo:
        await run_idempotent(_DeadFinalSetCache(), "k3", "fp", produce, ttl=30.0)

    assert excinfo.value.http_status == 503


class _ExpiredRecordCache:
    """Loses the first reservation, then reports the record gone on read."""

    def __init__(self) -> None:
        self.calls = 0

    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> bool:
        self.calls += 1
        return self.calls > 1

    async def get_json(self, key: str) -> Any:
        return None  # the record expired between reservation and read

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        return None

    async def delete(self, *keys: str) -> int:
        return 0


@pytest.mark.asyncio
async def test_expired_record_retries_as_fresh_request() -> None:
    cache = _ExpiredRecordCache()

    async def produce() -> dict[str, bool]:
        return {"ok": True}

    response, replayed = await run_idempotent(cache, "k4", "fp", produce, ttl=30.0)
    assert response == {"ok": True}
    assert replayed is False
    assert cache.calls == 2
