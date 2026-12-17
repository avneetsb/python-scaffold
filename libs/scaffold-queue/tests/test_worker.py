"""run_worker: connect, consume until stop, drain and close; fake NATS, no live broker (2.17)."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from typing import Any

import pytest
from scaffold_queue.worker import run_worker


class _FakeJS:
    async def stream_info(self, name: str) -> object:
        return object()

    async def add_stream(self, name: str, subjects: list[str]) -> object:
        return object()


class _FakeConn:
    def __init__(self) -> None:
        self.closed = False

    def jetstream(self) -> object:
        return _FakeJS()

    async def close(self) -> None:
        self.closed = True


class _FakeConsumer:
    def __init__(self, js: object, handler: Any, *, stream: str, max_workers: int) -> None:
        self.stream = stream
        self.max_workers = max_workers
        self.started = False
        self.stopped = False

    async def start(self) -> None:
        self.started = True

    async def stop(self) -> None:
        self.stopped = True


def _recording_factory(created: list[_FakeConsumer]) -> Callable[..., _FakeConsumer]:
    def factory(js: object, handler: Any, *, stream: str, max_workers: int) -> _FakeConsumer:
        consumer = _FakeConsumer(js, handler, stream=stream, max_workers=max_workers)
        created.append(consumer)
        return consumer

    return factory


async def _handler(data: bytes) -> None:
    return None


async def test_worker_consumes_until_stop_then_drains_and_closes() -> None:
    conn = _FakeConn()
    stop = asyncio.Event()
    created: list[_FakeConsumer] = []

    async def connect(url: str) -> _FakeConn:
        assert url == "nats://fake:4222"
        return conn

    async def trigger() -> None:
        await asyncio.sleep(0)
        stop.set()

    trigger_task = asyncio.create_task(trigger())
    await run_worker(
        _handler,
        nats_url="nats://fake:4222",
        stream="orders",
        max_workers=2,
        install_signal_handlers=False,
        stop=stop,
        connect=connect,
        consumer_factory=_recording_factory(created),
    )
    await trigger_task
    (consumer,) = created
    assert consumer.started
    assert consumer.stopped
    assert consumer.stream == "orders"
    assert consumer.max_workers == 2
    assert conn.closed


async def test_worker_connection_failure_returns_without_consuming() -> None:
    created: list[_FakeConsumer] = []

    async def connect(url: str) -> _FakeConn:
        raise OSError("nats down")

    await run_worker(
        _handler,
        nats_url="nats://fake:4222",
        install_signal_handlers=False,
        stop=asyncio.Event(),
        connect=connect,
        consumer_factory=_recording_factory(created),
    )
    assert created == []


async def test_worker_requires_a_nats_url() -> None:
    with pytest.raises(RuntimeError, match="NATS URL"):
        await run_worker(_handler, nats_url="")
