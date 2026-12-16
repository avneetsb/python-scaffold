"""Test fixtures: in-memory SQLite app with fake cache/queue (no live infra).

The fakes and the engine/state scaffolding come from the shared kit
(``scaffold_service.pytest_kit``, registered through its pytest11 entry point),
so this conftest only binds the kit to the service's own types.
"""

from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Any

import pytest
import pytest_asyncio
from example_service.config import Settings
from example_service.deps import AppState
from example_service.main import create_app
from fastapi.testclient import TestClient
from scaffold_db import Base
from scaffold_service.pytest_kit import ClientForApp, MakeAppState


@pytest_asyncio.fixture()
async def app_state(make_app_state: MakeAppState) -> AsyncIterator[Any]:
    yield await make_app_state(AppState, Settings(nats_url=""), Base.metadata)


@pytest.fixture()
def client(app_state: Any, client_for_app: ClientForApp) -> TestClient:
    return client_for_app(create_app(state=app_state))
