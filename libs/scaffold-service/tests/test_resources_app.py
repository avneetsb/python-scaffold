"""The create_service_app resources hook runs lifecycle and readiness (scaffold-7xi.2.16)."""

from __future__ import annotations

from typing import cast

from fastapi.testclient import TestClient
from scaffold_cache import RedisCache
from scaffold_service.app import create_service_app
from scaffold_service.resources import ServiceResources
from scaffold_service.testing import FakeCache, FakeProducer


def test_resources_app_serves_the_cache_readiness_check() -> None:
    resources = ServiceResources(cache=cast(RedisCache, FakeCache()))
    app = create_service_app(title="t", version="0.0.0", description="d", resources=resources)
    with TestClient(app) as client:
        body = client.get("/health/ready").json()
    assert body["status"] == "ok"
    assert body["checks"]["cache"] == "ok"


def test_resources_app_starts_the_producer_and_closes_the_cache_on_shutdown() -> None:
    producer = FakeProducer()
    cache = cast(RedisCache, FakeCache())
    resources = ServiceResources(producer=producer, cache=cache)
    app = create_service_app(title="t", version="0.0.0", description="d", resources=resources)
    with TestClient(app):
        assert producer.streams_ensured == 1
    assert resources.cache is None
    assert app.state.resources is resources
