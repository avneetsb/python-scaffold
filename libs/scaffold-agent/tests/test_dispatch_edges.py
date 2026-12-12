"""Edge branches of the dispatcher and the reference publish step (scaffold-ogp.11.1.3)."""

from __future__ import annotations

import json

import pytest
from scaffold_agent.dispatch import StepDispatcher, encode_step_request
from scaffold_agent.executor import StepContext
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow


@pytest.mark.asyncio
async def test_request_of_another_event_type_is_rejected() -> None:
    wf = Workflow("edge")

    @wf.step("fetch")
    async def fetch() -> None:
        return None

    store = InMemoryRunStore()
    await store.create_run("r-edge", "edge")
    data = json.dumps({"type": "something.else", "run_id": "r-edge", "step": "fetch"}).encode()
    with pytest.raises(ValueError, match=r"expected a step\.requested event"):
        await StepDispatcher(wf, store, owner="w1").handle(data)


@pytest.mark.asyncio
async def test_step_claimed_by_another_owner_is_not_run() -> None:
    ran: list[str] = []
    wf = Workflow("claimed")

    @wf.step("fetch")
    async def fetch() -> None:
        ran.append("fetch")

    store = InMemoryRunStore()
    await store.create_run("r-claim", "claimed")
    assert await store.claim_step("r-claim", "fetch", "other-owner")
    await StepDispatcher(wf, store, owner="w1").handle(encode_step_request("r-claim", "fetch"))
    assert ran == []


class _NeverFetch:
    async def fetch(self, url: str) -> str:
        raise AssertionError("publish must not fetch")


class _Unused:
    @property
    def text(self) -> str:
        return ""


class _NeverModel:
    async def chat(self, messages: list[dict[str, str]], **options: object) -> _Unused:
        raise AssertionError("publish must not call the model")


@pytest.mark.asyncio
async def test_publish_fails_loudly_when_summarize_output_is_missing() -> None:
    wf = build_research_and_summarize(
        fetcher=_NeverFetch(),
        llm=_NeverModel(),
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=[],
        url="https://example.com",
    )
    publish = wf.spec("publish").func
    with pytest.raises(RuntimeError, match="summarize output is missing"):
        await publish(StepContext("r-pub", {}))
