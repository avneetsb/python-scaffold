"""Worker process: consumes step.requested events and runs steps (scaffold-ogp.4.6.4).

Run with ``python -m workflow_service.worker`` (the ``workflow-worker`` compose service). It
shares the image with the API but never serves HTTP. Each request is resolved to the workflow
recorded in its run's log, then dispatched by ``StepDispatcher``. An unregistered workflow
raises, so the message is redelivered and, if it persists, dead-lettered.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import signal
import socket
from collections.abc import Awaitable, Callable, Mapping
from typing import Any, Protocol

from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.events import RunEvent
from scaffold_agent.fanout import RunFanout
from scaffold_agent.store import RunStore
from scaffold_agent.workflow import Workflow
from scaffold_queue.consumer import EventConsumer

from workflow_service.nats_bus import NatsCoreBus

logger = logging.getLogger("workflow_service.worker")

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


def registry() -> dict[str, Workflow]:
    """Workflows this worker can run. LLM_MODE=fake registers the reference workflow with
    deterministic dependencies (scaffold-qp3); any other mode registers none yet."""
    if os.environ.get("LLM_MODE") == "fake":
        from workflow_service.fake_mode import fake_registry

        return fake_registry(sink=[])
    return {}


async def run() -> None:
    from nats import connect
    from sqlalchemy.ext.asyncio import create_async_engine

    from workflow_service.store_sql import SqlRunStore

    nats_url = os.environ.get("NATS_URL", "nats://nats:4222")
    database_url = os.environ["DATABASE_URL"]

    engine = create_async_engine(database_url)
    store = SqlRunStore(engine)
    nc = await connect(nats_url)
    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        loop.add_signal_handler(sig, stop.set)
    try:
        await serve(nc, store, stop)
    finally:
        await nc.close()
        await engine.dispose()


async def serve(nc: Any, store: RunStore, stop: asyncio.Event) -> None:
    """Consume step requests until ``stop`` is set, then stop the consumer cleanly."""
    core_bus = NatsCoreBus()
    core_bus.attach(nc)
    fanout = RunFanout(store, core_bus)
    consumer = build_consumer(
        nc.jetstream(), registry(), store, owner=socket.gethostname(), fanout=fanout
    )
    await consumer.start()
    logger.info("worker started; consuming %s", STEP_SUBJECT)
    try:
        await stop.wait()
    finally:
        await consumer.stop()
        logger.info("worker stopped")


def main() -> None:
    asyncio.run(run())


if __name__ == "__main__":
    main()
