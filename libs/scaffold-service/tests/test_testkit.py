"""The shared pytest kit serves fakes and client fixtures to services (scaffold-7xi.2.15)."""

from __future__ import annotations

import asyncio
from collections.abc import Callable

from fastapi import FastAPI
from fastapi.testclient import TestClient
from scaffold_service.testing import FakeCache

pytest_plugins = ["scaffold_service.pytest_kit"]


def test_testkit_fake_cache_round_trips() -> None:
    cache = FakeCache()

    async def run() -> tuple[object, int, bool]:
        await cache.set_json("k", {"v": 1})
        value = await cache.get_json("k")
        removed = await cache.delete("k", "missing")
        return value, removed, await cache.ping()

    value, removed, alive = asyncio.run(run())
    assert value == {"v": 1}
    assert removed == 1
    assert alive is True


def test_testkit_fake_cache_fixture_is_fresh_per_test(fake_cache: FakeCache) -> None:
    assert fake_cache.store == {}


def test_testkit_client_for_app_serves_routes(
    client_for_app: Callable[[FastAPI], TestClient],
) -> None:
    app = FastAPI()

    @app.get("/ping")
    async def ping() -> dict[str, str]:
        return {"ok": "yes"}

    client = client_for_app(app)
    response = client.get("/ping")
    assert response.status_code == 200
    assert response.json() == {"ok": "yes"}
