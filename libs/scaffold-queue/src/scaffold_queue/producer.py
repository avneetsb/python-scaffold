"""NATS JetStream event producer."""

from __future__ import annotations

import asyncio
import json
from typing import Any

import nats.errors
from nats.js import JetStreamContext
from scaffold_core.correlation import CORRELATION_HEADER, current_correlation_id
from scaffold_core.types import JSONValue


class EventProducer:
    """Publishes JSON events to JetStream subjects."""

    def __init__(self, js: JetStreamContext, *, stream: str = "events") -> None:
        self._js = js
        self.stream = stream
        self._stream_done = asyncio.Event()

    async def stream_ready(self) -> bool:
        """True when the stream this producer writes is reachable (readiness probe)."""
        try:
            await self._js.stream_info(self.stream)
            return True
        except (OSError, nats.errors.Error):
            # A dead or unreachable server must read as not-ready, never raise.
            return False

    @property
    def dlq_stream(self) -> str:
        """Name of the dead-letter stream that captures ``dlq.<stream>``."""
        return f"{self.stream}-dlq"

    @property
    def dlq_subject(self) -> str:
        """Subject poison messages are published to. Outside ``<stream>.>`` by design."""
        return f"dlq.{self.stream}"

    async def ensure_stream(self, subjects: list[str] | None = None) -> None:
        """Create the event stream and its DLQ stream if missing (idempotent)."""
        subs = subjects or [f"{self.stream}.>"]
        await self._ensure(self.stream, subs)
        await self._ensure(self.dlq_stream, [self.dlq_subject])

    async def _ensure(self, name: str, subjects: list[str]) -> None:
        try:
            await self._js.stream_info(name)
        except Exception:  # noqa: BLE001  # create-on-missing covers transport errors
            # Any JetStream error here means "stream missing/unreachable": create it.
            await self._js.add_stream(name=name, subjects=subjects)

    async def publish(self, subject: str, payload: dict[str, JSONValue]) -> int:
        """Publish ``payload`` as JSON; returns the stream sequence number."""
        if not self._stream_done.is_set():
            await self.ensure_stream()
            self._stream_done.set()
        data = json.dumps(payload, sort_keys=True).encode()
        cid = current_correlation_id()
        if cid is None:
            ack = await self._js.publish(subject, data)
        else:
            ack = await self._js.publish(subject, data, headers={CORRELATION_HEADER: cid})
        return int(ack.seq)


def jetstream_context(connection: Any) -> JetStreamContext:
    """Convenience: obtain the JetStream context from a NATS connection."""
    ctx: JetStreamContext = connection.jetstream()
    return ctx
