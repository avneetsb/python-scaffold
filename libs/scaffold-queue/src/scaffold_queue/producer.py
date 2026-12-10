"""NATS JetStream event producer."""

from __future__ import annotations

import json
from typing import Any

from nats.js import JetStreamContext
from scaffold_core.types import JSONValue


class EventProducer:
    """Publishes JSON events to JetStream subjects."""

    def __init__(self, js: JetStreamContext, *, stream: str = "events") -> None:
        self._js = js
        self.stream = stream

    async def ensure_stream(self, subjects: list[str] | None = None) -> None:
        """Create the stream if it does not exist yet (idempotent)."""
        subs = subjects or [f"{self.stream}.>"]
        try:
            await self._js.stream_info(self.stream)
        except Exception:
            # Any JetStream error here means "stream missing/unreachable": create it.
            await self._js.add_stream(name=self.stream, subjects=subs)

    async def publish(self, subject: str, payload: dict[str, JSONValue]) -> int:
        """Publish ``payload`` as JSON; returns the stream sequence number."""
        data = json.dumps(payload, sort_keys=True).encode()
        ack = await self._js.publish(subject, data)
        return int(ack.sequence)


def jetstream_context(connection: Any) -> JetStreamContext:
    """Convenience: obtain the JetStream context from a NATS connection."""
    return connection.jetstream()
