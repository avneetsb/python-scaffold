"""Offline eval runner: replays case cassettes through workflows and checks expectations.

Each case file in ``tests/evals/cases`` names a workflow, an input, a cassette, and expectations.
Model calls are served from the cassette (replay mode), so the run is deterministic and needs no
network or key. Exit status is non-zero when any case fails. Run with ``make eval``.
"""

from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path
from typing import Any

import httpx
from scaffold_agent.approval import decide
from scaffold_agent.executor import run_workflow
from scaffold_agent.prompts import PromptRegistry
from scaffold_agent.ssrf import HttpFetcher
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.testing import CassetteClient
from workflow_service.reference import PROMPTS_ROOT, build_research_and_summarize

REPO = Path(__file__).resolve().parents[2]
CASES = REPO / "tests/evals/cases"
WORKFLOWS = {"research-and-summarize": build_research_and_summarize}


async def _run_case(case: dict[str, Any]) -> list[str]:
    failures: list[str] = []
    page = case["input"]["page"]
    url = case["input"]["url"]
    host = httpx.URL(url).host

    async def resolve(name: str) -> list[str]:
        if name != host:
            raise OSError(f"eval resolver has no record for {name}")
        return ["93.184.216.34"]

    fetcher = HttpFetcher(
        transport=httpx.MockTransport(lambda request: httpx.Response(200, text=page)),
        resolver=resolve,
    )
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
    try:
        first = await run_workflow(wf, store, "eval-run", owner="eval")
        if list(first.executed) != expect["executed_before_approval"]:
            expected = expect["executed_before_approval"]
            failures.append(f"executed {list(first.executed)} != {expected}")
        if list(first.waiting) != expect["waiting_before_approval"]:
            failures.append(f"waiting {list(first.waiting)} != {expect['waiting_before_approval']}")
        if case.get("approve"):
            await decide(store, "eval-run", "publish", approved=True, actor="eval")
            await run_workflow(wf, store, "eval-run", owner="eval")
            if sink != expect["published"]:
                failures.append(f"published {sink!r} != {expect['published']!r}")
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
