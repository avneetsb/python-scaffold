"""Acceptance scenarios of docs/specs/link-summarizer.md (scaffold-ogp.11.1.3).

Each test carries the markers ``acceptance`` and ``spec_link-summarizer``, so
``make accept SPEC=link-summarizer`` selects exactly these. They drive the real dispatcher,
approval gate and SSRF-guarded fetcher, with deterministic fetch and model doubles.
"""

from __future__ import annotations

import httpx
import pytest
from scaffold_agent.approval import approval_state, decide
from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.ssrf import HttpFetcher, SSRFBlockedError
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow

spec_link_summarizer = getattr(pytest.mark, "spec_link-summarizer")
acceptance = pytest.mark.acceptance
pytestmark = [pytest.mark.asyncio]

PAGE = "A public article about agentic scaffolds."


class _Fetcher:
    async def fetch(self, url: str) -> str:
        return PAGE


class _Result:
    @property
    def text(self) -> str:
        return "A short summary."


class _Model:
    async def chat(self, messages: list[dict[str, str]], **options: object) -> _Result:
        return _Result()


def _workflow(sink: list[str]) -> Workflow:
    return build_research_and_summarize(
        fetcher=_Fetcher(),
        llm=_Model(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=sink,
        url="https://example.com/article",
    )


async def _run_until_gate(store: InMemoryRunStore, wf: Workflow, run_id: str) -> None:
    dispatcher = StepDispatcher(wf, store, owner="accept")
    await dispatcher.handle(encode_step_request(run_id, "fetch"))
    await dispatcher.handle(encode_step_request(run_id, "summarize"))
    await dispatcher.handle(encode_step_request(run_id, "publish"))


@acceptance
@spec_link_summarizer
async def test_public_url_yields_a_pending_summary() -> None:
    sink: list[str] = []
    wf = _workflow(sink)
    store = InMemoryRunStore()
    await store.create_run("acc-pending", wf.name, input={"url": "https://example.com/article"})
    await _run_until_gate(store, wf, "acc-pending")
    assert approval_state(await store.events("acc-pending"), "publish") == "pending"
    assert sink == []


@acceptance
@spec_link_summarizer
async def test_approval_persists_the_summary() -> None:
    sink: list[str] = []
    wf = _workflow(sink)
    store = InMemoryRunStore()
    await store.create_run("acc-approve", wf.name, input={"url": "https://example.com/article"})
    await _run_until_gate(store, wf, "acc-approve")
    await decide(store, "acc-approve", "publish", approved=True, actor="owner")
    await StepDispatcher(wf, store, owner="accept").handle(
        encode_step_request("acc-approve", "publish")
    )
    assert sink == ["A short summary."]
    assert approval_state(await store.events("acc-approve"), "publish") == "approved"


@acceptance
@spec_link_summarizer
async def test_rejection_discards_the_summary() -> None:
    sink: list[str] = []
    wf = _workflow(sink)
    store = InMemoryRunStore()
    await store.create_run("acc-reject", wf.name, input={"url": "https://example.com/article"})
    await _run_until_gate(store, wf, "acc-reject")
    await decide(store, "acc-reject", "publish", approved=False, actor="owner")
    await StepDispatcher(wf, store, owner="accept").handle(
        encode_step_request("acc-reject", "publish")
    )
    assert sink == []
    assert any(e.type == "run.failed" for e in await store.events("acc-reject"))


@acceptance
@spec_link_summarizer
async def test_private_address_is_refused_before_any_fetch() -> None:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return httpx.Response(200, text="should never be read")

    async def loopback(host: str) -> list[str]:
        return ["127.0.0.1"]

    fetcher = HttpFetcher(transport=httpx.MockTransport(handler), resolver=loopback)
    with pytest.raises(SSRFBlockedError):
        await fetcher.fetch("http://internal.example/secret")
    assert requests == []
    await fetcher.aclose()
