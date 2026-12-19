"""Offline eval runner: replays case cassettes through workflows and checks expectations.

Each case file in ``tests/evals/cases`` names a workflow, an input, a cassette, and expectations.
Model calls are served from the cassette (replay mode), so the run is deterministic and needs no
network or key. Exit status is non-zero when any case fails. Run with ``make eval``.
"""

from __future__ import annotations

import asyncio
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

import httpx
from scaffold_agent.approval import ApprovalRejectedError, decide
from scaffold_agent.budget import Budget, BudgetExceededError, BudgetGuard
from scaffold_agent.executor import StepFailedError, run_workflow
from scaffold_agent.llm_client import LLMClient
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.reference import PROMPTS_ROOT, build_research_and_summarize
from scaffold_agent.ssrf import HttpFetcher
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.testing import CassetteClient

REPO = Path(__file__).resolve().parents[2]
CASES = REPO / "tests/evals/cases"
WORKFLOWS = {"research-and-summarize": build_research_and_summarize}


def _published_failures(sink: list[str], expected: list[str], *, live: bool) -> list[str]:
    """Check the published text against the case's expectation.

    Deterministic (cassette) runs compare exactly. Live runs (``LLM_LIVE=1``) cannot: a model words
    the same facts differently, so each expected word must appear in the output.
    """
    if not live:
        return [] if sink == expected else [f"published {sink!r} != {expected!r}"]
    published_words = set(re.findall(r"[a-z0-9]+", " ".join(sink).lower()))
    missing = [
        word
        for line in expected
        for word in re.findall(r"[a-z0-9]+", line.lower())
        if word not in published_words
    ]
    return [f"published lacks required facts {missing}"] if missing else []


# C901 accepted: eval case setup (mock transport, cassette, expectations).
async def _run_case(case: dict[str, Any]) -> list[str]:  # noqa: C901
    failures: list[str] = []
    page = case["input"]["page"]
    url = case["input"]["url"]
    host = httpx.URL(url).host

    records = case.get("resolves", {host: ["93.184.216.34"]})

    async def resolve(name: str) -> list[str]:
        if name not in records:
            raise OSError(f"eval resolver has no record for {name}")
        return list(records[name])

    fetcher = HttpFetcher(
        transport=httpx.MockTransport(lambda request: httpx.Response(200, text=page)),
        resolver=resolve,
    )
    model: LLMClient | CassetteClient
    if os.environ.get("LLM_LIVE") == "1":
        model = LLMClient.from_env(os.environ)
    else:
        model = CassetteClient(REPO / case["cassette"], mode="replay")
    sink: list[str] = []
    wf = WORKFLOWS[case["workflow"]](
        fetcher=fetcher,
        llm=model,
        prompts=PromptRegistry(PROMPTS_ROOT),
        sink=sink,
        url=url,
    )
    store = InMemoryRunStore()
    await store.create_run("eval-run", workflow=wf.name)
    expect = case["expectations"]
    budget = (
        BudgetGuard(Budget(max_steps=case["budget"]["max_steps"])) if "budget" in case else None
    )
    try:
        try:
            first = await run_workflow(wf, store, "eval-run", owner="eval", budget=budget)
        except (BudgetExceededError, StepFailedError) as exc:
            if expect.get("error") != type(exc).__name__:
                failures.append(f"raised {type(exc).__name__}: {exc}")
            if "budget_kind" in expect and getattr(exc, "kind", None) != expect["budget_kind"]:
                failures.append(
                    f"budget kind {getattr(exc, 'kind', None)!r} != {expect['budget_kind']!r}"
                )
            if "error_step" in expect and getattr(exc, "step", None) != expect["error_step"]:
                failures.append(
                    f"failed step {getattr(exc, 'step', None)!r} != {expect['error_step']!r}"
                )
            return failures
        if list(first.executed) != expect["executed_before_approval"]:
            expected = expect["executed_before_approval"]
            failures.append(f"executed {list(first.executed)} != {expected}")
        if list(first.waiting) != expect["waiting_before_approval"]:
            failures.append(f"waiting {list(first.waiting)} != {expect['waiting_before_approval']}")
        if case.get("restart"):
            # A fresh process: new workflow object, same store, step outputs not carried over.
            wf = WORKFLOWS[case["workflow"]](
                fetcher=fetcher, llm=model, prompts=PromptRegistry(PROMPTS_ROOT), sink=sink, url=url
            )
        if case.get("reject") or case.get("approve"):
            await decide(
                store, "eval-run", "publish", approved=bool(case.get("approve")), actor="eval"
            )
            try:
                resumed = await run_workflow(wf, store, "eval-run", owner="eval")
            except ApprovalRejectedError as exc:
                if expect.get("error") != type(exc).__name__:
                    failures.append(f"raised {type(exc).__name__}: {exc}")
                return failures
            except RuntimeError as exc:
                if expect.get("error") != type(exc).__name__:
                    failures.append(f"raised {type(exc).__name__}: {exc}")
                if "error_step" in expect and getattr(exc, "step", None) != expect["error_step"]:
                    failures.append(
                        f"failed step {getattr(exc, 'step', None)!r} != {expect['error_step']!r}"
                    )
                return failures
            if (
                "executed_after_resume" in expect
                and list(resumed.executed) != expect["executed_after_resume"]
            ):
                failures.append(
                    f"resumed {list(resumed.executed)} != {expect['executed_after_resume']}"
                )
            if "published" in expect:
                live = os.environ.get("LLM_LIVE") == "1"
                failures.extend(_published_failures(sink, expect["published"], live=live))
    finally:
        await model.aclose()
        await fetcher.aclose()
    return failures


async def _main() -> int:
    cases = sorted(CASES.glob("*.json"))
    if not cases:
        print("no eval cases found", file=sys.stderr)
        return 1
    failed = 0
    for path in cases:
        case = json.loads(path.read_text())
        failures = await _run_case(case)
        status = "PASS" if not failures else "FAIL"
        print(f"{status} {case['name']}")
        for item in failures:
            print(f"  - {item}")
        failed += bool(failures)
    print(f"{len(cases) - failed}/{len(cases)} eval cases passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(_main()))
