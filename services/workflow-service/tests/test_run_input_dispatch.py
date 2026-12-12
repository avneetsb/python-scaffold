"""A dispatched fetch step receives the URL the run was started with (scaffold-ogp.11.1.2)."""

from __future__ import annotations

import pytest
from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.store import InMemoryRunStore


class _RecordingFetcher:
    def __init__(self) -> None:
        self.urls: list[str] = []

    async def fetch(self, url: str) -> str:
        self.urls.append(url)
        return f"page {url}"


class _Result:
    @property
    def text(self) -> str:
        return "summary"


class _Model:
    async def chat(self, messages: list[dict[str, str]], **options: object) -> _Result:
        return _Result()


@pytest.mark.asyncio
async def test_dispatched_fetch_uses_the_run_input_url() -> None:
    fetcher = _RecordingFetcher()
    wf = build_research_and_summarize(
        fetcher=fetcher,
        llm=_Model(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=[],
        url="https://fallback.example",
    )
    store = InMemoryRunStore()
    await store.create_run(
        "r-e2e", "research-and-summarize", input={"url": "https://given.example"}
    )
    await StepDispatcher(wf, store, owner="worker-1").handle(encode_step_request("r-e2e", "fetch"))
    assert fetcher.urls == ["https://given.example"]
