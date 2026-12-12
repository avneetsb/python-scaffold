"""Reference workflow research-and-summarize (scaffold-ogp.4.6.5).

Three steps prove the LLM, tool and approval path end to end:

- ``fetch`` retrieves a page through the SSRF-guarded fetcher.
- ``summarize`` renders the versioned ``summarize`` prompt with the page and asks the model.
- ``publish`` is gated by approval, then hands the summary to a sink.

Step outputs are recorded in the run log, and the executor hands each step the outputs of the
steps already done (``StepContext``). A restarted worker therefore publishes the same summary
the first run produced. ``summarize`` re-fetches the page only if ``fetch``'s output is absent,
and ``publish`` fails loudly if ``summarize``'s output is absent from the log.
"""

from __future__ import annotations

from pathlib import Path
from typing import Protocol

from scaffold_agent.executor import StepContext
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.workflow import Workflow

PROMPTS_ROOT = Path(__file__).resolve().parents[2] / "prompts"
WORKFLOW_NAME = "research-and-summarize"


class _Fetcher(Protocol):
    async def fetch(self, url: str) -> str: ...


class _ChatResult(Protocol):
    @property
    def text(self) -> str: ...


class _Model(Protocol):
    async def chat(self, messages: list[dict[str, str]], **options: object) -> _ChatResult: ...


def build_research_and_summarize(
    *,
    fetcher: _Fetcher,
    llm: _Model,
    prompts: PromptRegistry,
    sink: list[str],
    url: str,
) -> Workflow:
    wf = Workflow(WORKFLOW_NAME)

    @wf.step("fetch", retries=1, timeout_seconds=30.0)
    async def fetch(ctx: StepContext) -> str:
        target = str((ctx.run_input or {}).get("url") or url)
        return await fetcher.fetch(target)

    @wf.step("summarize", depends_on=("fetch",), retries=1, timeout_seconds=120.0)
    async def summarize(ctx: StepContext) -> str:
        page = ctx.outputs.get("fetch") or await fetcher.fetch(url)
        prompt = prompts.load("summarize").render(content=page)
        result = await llm.chat([{"role": "user", "content": prompt}])
        return str(result.text)

    @wf.step("publish", depends_on=("summarize",), requires_approval=True)
    async def publish(ctx: StepContext) -> None:
        summary = ctx.outputs.get("summarize")
        if summary is None:
            raise RuntimeError("summarize output is missing from the run log")
        sink.append(summary)

    return wf
