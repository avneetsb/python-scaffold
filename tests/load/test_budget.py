"""Performance budgets: a p95 breach fails the load run (scaffold-ogp.5.3.1).

The evaluator reads a locust ``--csv`` stats file and the budgets file. Every budgeted
endpoint must appear in the measurement: a missing endpoint is a breach, not a pass.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from tests.load.budget import (
    Breach,
    evaluate,
    load_budgets,
    main,
    parse_locust_stats,
)

STATS_CSV = (
    "Type,Name,Request Count,Failure Count,Median Response Time,Average Response Time,"
    "Min Response Time,Max Response Time,Average Content Size,Requests/s,Failures/s,"
    "50%,66%,75%,80%,90%,95%,98%,99%,99.9%,99.99%,100%\n"
    "GET,/api/items,500,0,12,15,3,80,200,8.0,0.0,12,14,16,18,22,240,300,400,500,500,80\n"
    "GET,/api/health,500,0,2,2,1,9,40,8.0,0.0,2,2,2,2,3,4,5,6,7,8,9\n"
)


def test_budget_parses_p95_per_endpoint_from_locust_csv() -> None:
    measured = parse_locust_stats(STATS_CSV)
    assert measured == {"GET /api/items": 240.0, "GET /api/health": 4.0}


def test_budget_within_budget_passes() -> None:
    budgets = {"GET /api/items": 250.0, "GET /api/health": 10.0}
    assert evaluate(parse_locust_stats(STATS_CSV), budgets) == []


def test_budget_p95_over_budget_is_a_breach() -> None:
    budgets = {"GET /api/items": 200.0}
    breaches = evaluate(parse_locust_stats(STATS_CSV), budgets)
    assert breaches == [Breach("GET /api/items", measured=240.0, budget=200.0)]


def test_budget_unmeasured_endpoint_is_a_breach_not_a_pass() -> None:
    breaches = evaluate(parse_locust_stats(STATS_CSV), {"GET /api/missing": 100.0})
    assert [b.endpoint for b in breaches] == ["GET /api/missing"]


def test_budget_load_budgets_reads_the_committed_file(tmp_path: Path) -> None:
    path = tmp_path / "budgets.json"
    path.write_text(json.dumps({"endpoints": {"GET /api/items": {"p95_ms": 250}}}))
    assert load_budgets(path) == {"GET /api/items": 250.0}


def test_budget_cli_exits_non_zero_on_breach(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    stats = tmp_path / "stats.csv"
    stats.write_text(STATS_CSV)
    budgets = tmp_path / "budgets.json"
    budgets.write_text(json.dumps({"endpoints": {"GET /api/items": {"p95_ms": 200}}}))
    assert main([str(stats), str(budgets)]) == 1
    assert "GET /api/items" in capsys.readouterr().out
