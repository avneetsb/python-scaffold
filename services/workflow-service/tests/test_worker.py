"""Worker entrypoint: step.requested dispatch routed to the run's workflow (scaffold-ogp.4.6.4).

The worker is a separate process from the API. Its pure parts are tested here: the handler
resolves each request's run to the workflow recorded in its log, runs that step, and an
unknown workflow fails loudly so the message is redelivered and eventually dead-lettered.
The NATS and database wiring lives in ``run()`` and is exercised by the compose stack.
"""

from __future__ import annotations

from typing import Any

import pytest
from scaffold_agent.dispatch import encode_step_request
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow

from workflow_service.worker import build_consumer, build_handler


def _workflow(name: str, ran: list[str]) -> Workflow:
    wf = Workflow(name)

    @wf.step("fetch")
    async def fetch() -> None:
        ran.append(f"{name}:fetch")

    return wf


async def test_worker_handler_runs_the_step_in_the_workflow_recorded_for_the_run() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    workflows = {"alpha": _workflow("alpha", ran), "beta": _workflow("beta", ran)}
    await store.create_run("run-1", workflow="beta")

    handler = build_handler(workflows, store, owner="worker-a")
    await handler(encode_step_request("run-1", "fetch"))

    assert ran == ["beta:fetch"]
    types = [e.type for e in await store.events("run-1")]
    assert types == ["run.created", "step.started", "step.succeeded"]


async def test_worker_handler_refuses_a_run_whose_workflow_is_not_registered() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-1", workflow="gamma")
    handler = build_handler({"alpha": _workflow("alpha", [])}, store, owner="worker-a")
    with pytest.raises(KeyError, match="gamma"):
        await handler(encode_step_request("run-1", "fetch"))


async def test_worker_consumer_subscribes_to_events_with_the_dlq_wired() -> None:
    store = InMemoryRunStore()
    workflows = {"alpha": _workflow("alpha", [])}

    class _JS:
        async def subscribe(self, subject: str, durable: str | None = None) -> Any:
            self.subject = subject
            self.durable = durable
            raise RuntimeError("not started in this test")

    consumer = build_consumer(_JS(), workflows, store, owner="worker-a")
    assert consumer.dlq_subject == "dlq.events"
    assert consumer.max_deliver >= 1
