"""Worker process parts: consume step.requested events and run steps (scaffold-7xi.9.4).

Harvested from the workflow sample's worker.py (scaffold-ogp.4.6.4). The registry is a
parameter, not a module global: the caller supplies the workflows this worker can run.
Unlike the service original, :func:`serve` receives the fanout ready-made instead of
building one from the NATS core bus, which stays in the service until the core-bus
harvest lands. Each request is resolved to the workflow recorded in its run's log, then
dispatched by ``StepDispatcher``. An unregistered workflow raises, so the message is
redelivered and, if it persists, dead-lettered.
"""

from __future__ import annotations

import asyncio
import json
import logging
import socket
from collections.abc import Awaitable, Callable, Mapping
from typing import Any, Protocol

from scaffold_queue.consumer import EventConsumer

from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.events import RunEvent
from scaffold_agent.store import RunStore
from scaffold_agent.workflow import Workflow

logger = logging.getLogger("scaffold_agent.worker")

STEP_SUBJECT = "events.step.requested"
DURABLE = "workflow-worker"


class EventPublisher(Protocol):
    async def publish(self, event: RunEvent) -> None: ...


def build_handler(
    workflows: Mapping[str, Workflow],
    store: RunStore,
    *,
    owner: str,
    publish_ready: Callable[[str, str], Awaitable[None]] | None = None,
    fanout: EventPublisher | None = None,
) -> Callable[[bytes], Awaitable[None]]:
    async def handle(data: bytes) -> None:
        try:
            body = json.loads(data)
        except json.JSONDecodeError as exc:
            raise ValueError(f"malformed step.requested event: {exc.msg}") from exc
        if not isinstance(body, dict) or "run_id" not in body:
            raise ValueError("malformed step.requested event: run_id is required")
        run_id = str(body["run_id"])
        events = await store.events(run_id)
        workflow = str(events[0].model_dump()["payload"]["workflow"])
        if workflow not in workflows:
            raise KeyError(f"workflow '{workflow}' is not registered in this worker")
        before = await store.events(run_id)
        last_seq = before[-1].seq if before else 0
        await StepDispatcher(
            workflows[workflow], store, owner=owner, on_ready=publish_ready
        ).handle(data)
        if fanout is not None:
            for event in await store.events(run_id):
                if event.seq > last_seq:
                    await fanout.publish(event)

    return handle


def build_consumer(
    js: Any,
    workflows: Mapping[str, Workflow],
    store: RunStore,
    *,
    owner: str,
    fanout: EventPublisher | None = None,
) -> EventConsumer:
    async def publish_ready(run_id: str, step: str) -> None:
        """A dependent step became ready: request it on the subject this worker drains."""
        await js.publish(STEP_SUBJECT, encode_step_request(run_id, step))

    return EventConsumer(
        js,
        build_handler(workflows, store, owner=owner, publish_ready=publish_ready, fanout=fanout),
        subject=STEP_SUBJECT,
        durable=DURABLE,
    )


async def serve(
    nc: Any,
    store: RunStore,
    stop: asyncio.Event,
    *,
    workflows: Mapping[str, Workflow],
    fanout: EventPublisher | None = None,
    owner: str | None = None,
) -> None:
    """Consume step requests until ``stop`` is set, then stop the consumer cleanly."""
    consumer = build_consumer(
        nc.jetstream(), workflows, store, owner=owner or socket.gethostname(), fanout=fanout
    )
    await consumer.start()
    logger.info("worker started; consuming %s", STEP_SUBJECT)
    try:
        await stop.wait()
    finally:
        await consumer.stop()
        logger.info("worker stopped")
