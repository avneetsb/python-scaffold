"""Worker contract: step dispatch, fanout, successors and serve lifecycle (scaffold-7xi.9.4).

Harvested from the workflow sample: test_worker.py (dispatch routing and DLQ wiring,
scaffold-ogp.4.6.4), test_worker_fanout.py, test_worker_successors.py and
test_worker_serve.py (scaffold-ogp.5.3.2 coverage), merged into the DoD-named file.
The serve test adapts to the lib's serve signature: workflows and fanout are
parameters instead of the module building them from the service registry and the
NATS core bus.
"""

from __future__ import annotations

import asyncio
from typing import Any

import pytest
from scaffold_agent import worker
from scaffold_agent.dispatch import encode_step_request
from scaffold_agent.events import RunEvent
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.worker import build_consumer, build_handler
from scaffold_agent.workflow import Workflow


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


class _Fetcher:
    async def fetch(self, url: str) -> str:
        return f"page {url}"


class _Result:
    @property
    def text(self) -> str:
        return "summary"


class _Model:
    async def chat(self, messages: list[dict[str, str]], **options: object) -> _Result:
        return _Result()


@pytest.mark.asyncio
async def test_handler_announces_summarize_after_fetch() -> None:
    wf = build_research_and_summarize(
        fetcher=_Fetcher(),
        llm=_Model(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=[],
        url="https://fallback.example",
    )
    store = InMemoryRunStore()
    await store.create_run("r-w", wf.name, input={"url": "https://given.example"})
    announced: list[tuple[str, str]] = []

    async def publish_ready(run_id: str, step: str) -> None:
        announced.append((run_id, step))

    handler = build_handler({wf.name: wf}, store, owner="worker-1", publish_ready=publish_ready)
    await handler(encode_step_request("r-w", "fetch"))
    assert announced == [("r-w", "summarize")]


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
    await worker.serve(_FakeNats(), store=InMemoryRunStore(), stop=stop, workflows={}, fanout=None)
    assert consumer.started is True
    assert consumer.stopped is True
