"""run_idempotent caches a JSON-safe form of Pydantic responses (scaffold-6w3).

Storing the model object itself made json.dumps raise TypeError on every
successful create; the record must hold the serialised shape instead.
"""

from __future__ import annotations

import json
from typing import Any

import pytest
from pydantic import BaseModel
from scaffold_service.idempotency import run_idempotent


class _Item(BaseModel):
    name: str
    id: int = 1


class _RecordingCache:
    def __init__(self) -> None:
        self.stored: dict[str, Any] = {}

    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> bool:
        json.dumps(value)  # the real cache serialises; a TypeError must not escape
        if key in self.stored:  # SET NX semantics: an existing key is not reserved
            return False
        self.stored[key] = value
        return True

    async def get_json(self, key: str) -> Any:
        record = self.stored.get(key)
        return None if record is None else record

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        json.dumps(value)
        self.stored[key] = value

    async def delete(self, *keys: str) -> int:
        for key in keys:
            self.stored.pop(key, None)
        return len(keys)


@pytest.mark.asyncio
async def test_pydantic_response_is_cached_serialisable() -> None:
    cache = _RecordingCache()

    async def produce() -> Any:
        return _Item(name="drill")

    first, replayed = await run_idempotent(cache, "k1", "fp", produce, ttl=30.0)
    assert first == _Item(name="drill")
    assert replayed is False

    record = next(iter(cache.stored.values()))
    assert record["state"] == "done"
    assert record["response"] == {"name": "drill", "id": 1}

    second, replayed = await run_idempotent(cache, "k1", "fp", produce, ttl=30.0)
    assert replayed is True
    assert second == {"name": "drill", "id": 1}


@pytest.mark.asyncio
async def test_dict_response_is_cached_verbatim() -> None:
    cache = _RecordingCache()

    async def produce() -> Any:
        return {"name": "drill", "id": 1}

    first, replayed = await run_idempotent(cache, "k2", "fp", produce, ttl=30.0)
    assert first == {"name": "drill", "id": 1}
    assert replayed is False
    record = next(iter(cache.stored.values()))
    assert record["response"] == {"name": "drill", "id": 1}
