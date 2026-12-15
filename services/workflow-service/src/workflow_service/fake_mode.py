"""Deterministic fake-mode registry for workflow-service (scaffold-qp3).

FakeLLM, FakeFetcher and the offline resolver moved to scaffold_agent.testing
(scaffold-7xi.9.6); this module keeps the demo registry the worker starts under
LLM_MODE=fake until the sample packages are deleted in P8. The canned LLM is the
unified scripting-or-canned FakeLLM built with no script.
"""

from __future__ import annotations

from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.testing import FakeFetcher, FakeLLM
from scaffold_agent.workflow import Workflow


def fake_registry(*, sink: list[str]) -> dict[str, Workflow]:
    wf = build_research_and_summarize(
        fetcher=FakeFetcher(),
        llm=FakeLLM(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=sink,
        url="https://example.invalid/fake",
    )
    return {wf.name: wf}
