"""Pytest fixtures for generated services (scaffold-7xi.2.15).

Register once in a service's conftest with ``pytest_plugins = ["scaffold_service.pytest_kit"]``.
Fixtures: ``fake_cache`` (an in-memory cache) and ``client_for_app`` (a factory that opens a
TestClient for any FastAPI app and closes every client at teardown).
"""

from __future__ import annotations

from collections.abc import Callable, Iterator

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from scaffold_service.testing import FakeCache


@pytest.fixture()
def fake_cache() -> FakeCache:
    return FakeCache()


@pytest.fixture()
def client_for_app() -> Iterator[Callable[[FastAPI], TestClient]]:
    opened: list[TestClient] = []

    def open_client(app: FastAPI) -> TestClient:
        client = TestClient(app)
        client.__enter__()
        opened.append(client)
        return client

    yield open_client
    for client in opened:
        client.__exit__(None, None, None)
