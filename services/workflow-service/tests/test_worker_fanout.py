"""The worker publishes the events it appends so live SSE followers see steps."""

from __future__ import annotations

import pytest
from scaffold_agent.dispatch import encode_step_request
from scaffold_agent.events import RunEvent
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow

from workflow_service.worker import build_handler


class _RecordingFanout:
    def __init__(self) -> None:
        self.types: list[str] = []

    async def publish(self, event: RunEvent) -> None:
        self.types.append(event.type)


@pytest.mark.asyncio
async def test_worker_publishes_step_events_to_the_fanout() -> None:
    wf = Workflow("one-step")

    @wf.step("fetch")
    async def fetch() -> str:
        return "page"

    store = InMemoryRunStore()
    await store.create_run("r-fan", wf.name)
    fanout = _RecordingFanout()
    handler = build_handler({wf.name: wf}, store, owner="w1", fanout=fanout)
    await handler(encode_step_request("r-fan", "fetch"))
    assert fanout.types == ["step.started", "step.succeeded"]
