"""The fetch step reads the URL from the run's input when present (scaffold-ogp.11.1.2)."""

from __future__ import annotations

import pytest
from scaffold_agent.executor import StepContext
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize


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
async def test_fetch_uses_the_run_input_url() -> None:
    fetcher = _RecordingFetcher()
    wf = build_research_and_summarize(
        fetcher=fetcher,
        llm=_Model(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=[],
        url="https://fallback.example",
    )
    fetch = wf.spec("fetch").func
    await fetch(StepContext("r-1", {}, run_input={"url": "https://given.example"}))
    assert fetcher.urls == ["https://given.example"]
