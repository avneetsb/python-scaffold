"""Reference workflow research-and-summarize: LLM + tool + approval end to end (scaffold-ogp.4.6.5).

Steps: fetch (the SSRF-guarded http_fetch), summarize (a versioned prompt through the LLM
client), and publish (gated by approval). Tests use a FakeLLM with a scripted answer and a
mock HTTP transport, so no live endpoint or key is needed.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

import httpx
import pytest
from scaffold_agent.approval import decide
from scaffold_agent.executor import run_workflow
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.ssrf import HttpFetcher
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.testing import FakeLLM

from workflow_service.reference import PROMPTS_ROOT, build_research_and_summarize

PAGE = "The quick brown fox. It jumps over the lazy dog."


def _resolver(mapping: dict[str, list[str]]) -> Any:
    async def resolve(host: str) -> list[str]:
        return mapping[host]

    return resolve


def _fetcher() -> HttpFetcher:
    return HttpFetcher(
        transport=httpx.MockTransport(lambda request: httpx.Response(200, text=PAGE)),
        resolver=_resolver({"example.com": ["93.184.216.34"], "localhost": ["127.0.0.1"]}),
    )


async def test_reference_workflow_pauses_for_approval_after_summarising(tmp_path: Path) -> None:
    store = InMemoryRunStore()
    fetcher = _fetcher()
    llm = FakeLLM(["- fox\n- dog"])
    sink: list[str] = []
    wf = build_research_and_summarize(
        fetcher=fetcher,
        llm=llm,
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=sink,
        url="https://example.com/article",
    )
    await store.create_run("run-1", workflow=wf.name)

    result = await run_workflow(wf, store, "run-1", owner="worker-a")

    assert result.executed == ("fetch", "summarize")
    assert result.waiting == ("publish",)
    assert sink == [], "nothing is published before approval"
    await fetcher.aclose()


async def test_reference_workflow_publishes_the_summary_once_approved() -> None:
    store = InMemoryRunStore()
    fetcher = _fetcher()
    llm = FakeLLM(["- fox\n- dog"])
    sink: list[str] = []
    wf = build_research_and_summarize(
        fetcher=fetcher,
        llm=llm,
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=sink,
        url="https://example.com/article",
    )
    await store.create_run("run-1", workflow=wf.name)
    await run_workflow(wf, store, "run-1", owner="worker-a")

    await decide(store, "run-1", "publish", approved=True, actor="alice")
    result = await run_workflow(wf, store, "run-1", owner="worker-a")

    assert result.executed == ("publish",)
    assert sink == ["- fox\n- dog"]
    assert len(llm.calls) == 1, "the model is called once, in the summarize step only"
    await fetcher.aclose()


async def test_reference_workflow_summarise_prompt_carries_the_fetched_page() -> None:
    store = InMemoryRunStore()
    fetcher = _fetcher()
    llm = FakeLLM(["summary"])
    wf = build_research_and_summarize(
        fetcher=fetcher,
        llm=llm,
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=[],
        url="https://example.com/article",
    )
    await store.create_run("run-1", workflow=wf.name)
    await run_workflow(wf, store, "run-1", owner="worker-a")

    sent = llm.calls[0]["messages"][0]["content"]
    assert PAGE in sent
    assert "{{" not in sent, "every template variable must be rendered"
    await fetcher.aclose()


async def test_reference_workflow_refuses_a_private_url_before_calling_the_model() -> None:
    store = InMemoryRunStore()
    fetcher = _fetcher()
    llm = FakeLLM(["never"])
    wf = build_research_and_summarize(
        fetcher=fetcher,
        llm=llm,
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=[],
        url="http://localhost:8000/admin",
    )
    await store.create_run("run-1", workflow=wf.name)

    from scaffold_agent.executor import StepFailedError

    with pytest.raises(StepFailedError, match="fetch"):
        await run_workflow(wf, store, "run-1", owner="worker-a")
    assert llm.calls == [], "the model must not see a page the guard refused"
    await fetcher.aclose()
