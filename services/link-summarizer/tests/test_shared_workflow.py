"""link-summarizer reuses the shared research-and-summarize workflow (scaffold-ogp.11.1.2)."""

from __future__ import annotations

from pathlib import Path

from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize


class _Fetcher:
    async def fetch(self, url: str) -> str:
        return f"page for {url}"


class _Result:
    @property
    def text(self) -> str:
        return "summary"


class _Model:
    async def chat(self, messages: list[dict[str, str]], **options: object) -> _Result:
        return _Result()


def test_shared_builder_names_the_reference_workflow() -> None:
    wf = build_research_and_summarize(
        fetcher=_Fetcher(),
        llm=_Model(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=[],
        url="https://example.com",
    )
    assert wf.name == "research-and-summarize"


def test_shared_prompts_root_holds_the_summarize_prompt() -> None:
    assert isinstance(PROMPTS_ROOT, Path)
    assert (PROMPTS_ROOT / "summarize" / "v1.md").is_file()
