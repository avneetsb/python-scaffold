"""Reference workflow research-and-summarize (scaffold-ogp.4.6.5).

Three steps prove the LLM, tool and approval path end to end:

- ``fetch`` retrieves a page through the SSRF-guarded fetcher.
- ``summarize`` renders the versioned ``summarize`` prompt with the page and asks the model.
- ``publish`` is gated by approval, then hands the summary to a sink.

Step outputs live in memory for this run. The executor does not persist them, so a restart
between steps has consequences. ``summarize`` re-fetches the page when it is missing, because
that request is idempotent. ``publish`` fails loudly when the summary is missing, rather than
publishing a stale or empty value.
"""

from __future__ import annotations

from pathlib import Path
from typing import Protocol

from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.workflow import Workflow

PROMPTS_ROOT = Path(__file__).resolve().parents[2] / "prompts"
WORKFLOW_NAME = "research-and-summarize"


class _Fetcher(Protocol):
    async def fetch(self, url: str) -> str: ...


class _Model(Protocol):
    async def chat(self, messages: list[dict[str, str]], **options: object) -> object: ...


def build_research_and_summarize(
    *,
    fetcher: _Fetcher,
    llm: _Model,
    prompts: PromptRegistry,
    sink: list[str],
    url: str,
) -> Workflow:
    wf = Workflow(WORKFLOW_NAME)
    state: dict[str, str] = {}

    @wf.step("fetch", retries=1, timeout_seconds=30.0)
    async def fetch() -> None:
        state["page"] = await fetcher.fetch(url)

    @wf.step("summarize", depends_on=("fetch",), retries=1, timeout_seconds=120.0)
    async def summarize() -> None:
        page = state.get("page") or await fetcher.fetch(url)
        prompt = prompts.load("summarize").render(content=page)
        result = await llm.chat([{"role": "user", "content": prompt}])
        state["summary"] = str(getattr(result, "text"))

    @wf.step("publish", depends_on=("summarize",), requires_approval=True)
    async def publish() -> None:
        if "summary" not in state:
            raise RuntimeError("summary is not in memory; refusing to publish")
        sink.append(state["summary"])

    return wf
