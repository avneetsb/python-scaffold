"""The agent feature mounts the runs API in the generated service (scaffold-7xi.10.8).

Mirrors libs/scaffold-agent/tests/test_http_runs.py's offline harness: a SQLite runs
store created with ``create_schema`` and an in-memory core bus, injected through the
``build_engine``/``build_bus`` factories that agent_http documents as its test seam.
NullPool keeps the file-backed engine safe across TestClient's portal loop. The second
test proves the mount is flag-gated: without the agent feature ``/runs`` is absent and
the app builds unchanged.
"""

from __future__ import annotations

import asyncio
import importlib.util
import sys
from collections.abc import Awaitable, Callable
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from scaffold_agent.store_sql import create_schema
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.pool import NullPool

REPO = Path(__file__).resolve().parents[1]


class _Subscription:
    def __init__(
        self, bus: _Bus, subject: str, callback: Callable[[bytes], Awaitable[None]]
    ) -> None:
        self._bus = bus
        self._subject = subject
        self._callback = callback

    async def unsubscribe(self) -> None:
        self._bus.subs[self._subject].remove(self._callback)


class _Bus:
    """In-memory core bus (the lib harness's fake): publish fans out to subscribers."""

    def __init__(self) -> None:
        self.subs: dict[str, list[Callable[[bytes], Awaitable[None]]]] = {}

    async def publish(self, subject: str, payload: bytes) -> None:
        for callback in list(self.subs.get(subject, [])):
            await callback(payload)

    async def subscribe(
        self, subject: str, callback: Callable[[bytes], Awaitable[None]]
    ) -> _Subscription:
        self.subs.setdefault(subject, []).append(callback)
        return _Subscription(self, subject, callback)


def _render(tmp_path: Path, name: str, flags: tuple[str, ...]) -> Path:
    root = tmp_path / "repo"
    (root / "services").mkdir(parents=True)
    (root / "pyproject.toml").write_text(
        '[dependency-groups]\ndev = [\n    "scaffold-core",\n]\n\n'
        "[tool.uv.sources]\nscaffold-core = { workspace = true }\n"
    )
    (root / "docker-compose.yml").write_text("name: scaffold\nservices: {}\n")
    script = REPO / "scripts" / "new_service.py"
    spec = importlib.util.spec_from_file_location("new_service", script)
    assert spec is not None
    assert spec.loader is not None
    gen = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gen)
    generated: Path = gen.generate(name, root=root, lock=False, features=flags)
    return generated


def _purge(pkg: str) -> None:
    for name in [n for n in sys.modules if n == pkg or n.startswith(f"{pkg}.")]:
        del sys.modules[name]


def test_agent_feature_mounts_the_runs_api(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    out = _render(tmp_path, "shop-api", ("agent",))
    sys.path.insert(0, str(out / "src"))
    try:
        agent_http = importlib.import_module("shop_api.agent_http")
        create_app = importlib.import_module("shop_api.main").create_app

        engine = create_async_engine(
            f"sqlite+aiosqlite:///{tmp_path / 'runs.db'}",
            connect_args={"timeout": 30},
            poolclass=NullPool,
        )
        asyncio.run(create_schema(engine))
        monkeypatch.setattr(agent_http, "build_engine", lambda: engine)
        monkeypatch.setattr(agent_http, "build_bus", _Bus)

        with TestClient(create_app()) as client:
            created = client.post(
                "/runs", json={"workflow": "research-and-summarize", "run_id": "r1"}
            )
            assert created.status_code == 201
            assert created.json()["status"] == "running"

            listed = client.get("/runs")
            assert listed.status_code == 200
            page = listed.json()
            assert [run["run_id"] for run in page["items"]] == ["r1"]
            assert page["next_cursor"] is None
    finally:
        sys.path.remove(str(out / "src"))
        _purge("shop_api")


def test_runs_api_absent_without_the_agent_flag(tmp_path: Path) -> None:
    out = _render(tmp_path, "plain-svc", ())
    sys.path.insert(0, str(out / "src"))
    try:
        create_app = importlib.import_module("plain_svc.main").create_app

        with TestClient(create_app()) as client:
            assert client.get("/runs").status_code == 404
    finally:
        sys.path.remove(str(out / "src"))
        _purge("plain_svc")
