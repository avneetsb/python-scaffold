"""The worker's handler announces dependent steps through its publisher (scaffold-ogp.5.3.2)."""

from __future__ import annotations

import pytest
from scaffold_agent.dispatch import encode_step_request
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.store import InMemoryRunStore

from workflow_service.worker import build_handler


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
