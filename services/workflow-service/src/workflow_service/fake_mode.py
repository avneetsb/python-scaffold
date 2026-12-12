"""Deterministic dependencies for LLM_MODE=fake (scaffold-qp3).

The run path (API -> store -> worker -> SSE) can be exercised end to end with no LLM key and no
network: the fetcher returns a canned page, the model returns a canned summary shaped like the real
ChatResult, and the sink is in memory. Nothing here reaches a real provider.
"""

from __future__ import annotations

import ipaddress

from scaffold_agent.llm_client import ChatResult
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.ssrf import check_url
from scaffold_agent.workflow import Workflow

_PUBLIC_STAND_IN = "93.184.216.34"


async def _offline_resolver(host: str) -> list[str]:
    """IP literals resolve to themselves; hostnames to a fixed public address (no DNS)."""
    try:
        ipaddress.ip_address(host)
    except ValueError:
        return [_PUBLIC_STAND_IN]
    return [host]


class FakeFetcher:
    """Deterministic fetch that still enforces the SSRF guard (scaffold-ogp.11.1.3)."""

    async def fetch(self, url: str) -> str:
        await check_url(url, resolver=_offline_resolver)
        return f"Deterministic page content for {url}."


class FakeLLM:
    async def chat(self, messages: list[dict[str, str]], **options: object) -> ChatResult:
        prompt = messages[-1]["content"] if messages else ""
        return ChatResult(
            text=f"Fake summary ({len(prompt)} prompt chars).",
            finish_reason="stop",
            prompt_tokens=0,
            completion_tokens=0,
            total_tokens=0,
        )


def fake_registry(*, sink: list[str]) -> dict[str, Workflow]:
    wf = build_research_and_summarize(
        fetcher=FakeFetcher(),
        llm=FakeLLM(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=sink,
        url="https://example.invalid/fake",
    )
    return {wf.name: wf}
