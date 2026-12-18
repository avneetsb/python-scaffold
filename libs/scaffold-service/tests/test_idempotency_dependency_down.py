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
