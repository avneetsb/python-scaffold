"""@workflow/@step definition API: plain Python with declared retries, timeout and idempotency
keys (scaffold-ogp.4.4.1).

Definition is pure: decorating a step records metadata and never runs the step. Validation
happens at declaration, so the step graph is a DAG by construction (a step may depend only
on steps declared before it).
"""

from __future__ import annotations

import pytest
from scaffold_agent.workflow import Workflow, WorkflowDefinitionError


def test_workflow_define_steps_keep_declaration_order() -> None:
    wf = Workflow("summarise")

    @wf.step("fetch")
    async def fetch() -> str:
        return "page"

    @wf.step("draft", depends_on=("fetch",))
    async def draft() -> str:
        return "text"

    assert wf.step_names() == ("fetch", "draft")
    assert wf.spec("draft").depends_on == ("fetch",)


def test_workflow_define_duplicate_step_names_are_refused() -> None:
    wf = Workflow("w")

    @wf.step("fetch")
    async def first() -> None:
        return None

    with pytest.raises(WorkflowDefinitionError, match="already defined"):

        @wf.step("fetch")
        async def second() -> None:
            return None


def test_workflow_define_dependency_must_be_declared_earlier() -> None:
    wf = Workflow("w")
    with pytest.raises(WorkflowDefinitionError, match="unknown step 'later'"):

        @wf.step("draft", depends_on=("later",))
        async def draft() -> None:
            return None


def test_workflow_define_rejects_invalid_retries_and_timeouts() -> None:
    wf = Workflow("w")
    with pytest.raises(WorkflowDefinitionError, match="retries"):

        @wf.step("a", retries=-1)
        async def a() -> None:
            return None

    with pytest.raises(WorkflowDefinitionError, match="timeout"):

        @wf.step("b", timeout_seconds=0)
        async def b() -> None:
            return None


def test_workflow_define_idempotency_key_template_resolves_per_run_and_step() -> None:
    wf = Workflow("w")

    @wf.step("fetch", idempotency_key="{run_id}:{step}")
    async def fetch() -> None:
        return None

    assert wf.spec("fetch").idempotency_key_for(run_id="run-1") == "run-1:fetch"


def test_workflow_define_idempotency_template_with_unknown_placeholder_is_refused() -> None:
    wf = Workflow("w")
    with pytest.raises(WorkflowDefinitionError, match="placeholder"):

        @wf.step("fetch", idempotency_key="{run_id}:{nonsense}")
        async def fetch() -> None:
            return None


def test_workflow_define_decorating_does_not_run_the_step() -> None:
    calls: list[str] = []
    wf = Workflow("w")

    @wf.step("fetch")
    async def fetch() -> None:
        calls.append("ran")

    assert calls == [], "declaring a step must not execute it"


async def test_workflow_define_the_original_function_is_preserved() -> None:
    wf = Workflow("w")

    @wf.step("fetch")
    async def fetch() -> str:
        return "page"

    assert await wf.spec("fetch").func() == "page"


def test_workflow_define_unknown_step_lookup_raises() -> None:
    wf = Workflow("w")
    with pytest.raises(KeyError, match="nope"):
        wf.spec("nope")
