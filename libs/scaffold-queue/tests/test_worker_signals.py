"""run_worker installs SIGINT/SIGTERM handlers that stop consumption and drain (2.17)."""

from __future__ import annotations

import asyncio
import os
import signal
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
        self.stopped = False

    async def start(self) -> None:
        return None

    async def stop(self) -> None:
        self.stopped = True


async def _handler(data: bytes) -> None:
    return None


@pytest.mark.skipif(not hasattr(signal, "SIGTERM"), reason="POSIX signals only")
async def test_worker_sigterm_stops_consumption_and_closes() -> None:
    conn = _FakeConn()
    consumers: list[_FakeConsumer] = []

    async def connect(url: str) -> _FakeConn:
        return conn

    def factory(js: object, handler: Any, *, stream: str, max_workers: int) -> _FakeConsumer:
        consumer = _FakeConsumer(js, handler, stream=stream, max_workers=max_workers)
        consumers.append(consumer)
        return consumer

    loop = asyncio.get_running_loop()
    loop.call_later(0.05, os.kill, os.getpid(), signal.SIGTERM)
    await asyncio.wait_for(
        run_worker(
            _handler,
            nats_url="nats://fake:4222",
            install_signal_handlers=True,
            connect=connect,
            consumer_factory=factory,
        ),
        timeout=5,
    )
    (consumer,) = consumers
    assert consumer.stopped
    assert conn.closed
