"""serve() runs the consumer until the stop event, then stops it (scaffold-ogp.5.3.2 coverage)."""

from __future__ import annotations

import asyncio
from typing import Any

import pytest
from scaffold_agent.store import InMemoryRunStore

from workflow_service import worker


class _FakeJetStream:
    pass


class _FakeNats:
    def jetstream(self) -> _FakeJetStream:
        return _FakeJetStream()


class _FakeConsumer:
    def __init__(self) -> None:
        self.started = False
        self.stopped = False

    async def start(self) -> None:
        self.started = True

    async def stop(self) -> None:
        self.stopped = True


@pytest.mark.asyncio
async def test_serve_runs_the_consumer_until_stop(monkeypatch: pytest.MonkeyPatch) -> None:
    consumer = _FakeConsumer()

    def fake_build(js: Any, workflows: Any, store: Any, *, owner: str, fanout: Any) -> Any:
        return consumer

    monkeypatch.setattr(worker, "build_consumer", fake_build)
    stop = asyncio.Event()
    stop.set()
    await worker.serve(_FakeNats(), store=InMemoryRunStore(), stop=stop)
    assert consumer.started is True
    assert consumer.stopped is True
