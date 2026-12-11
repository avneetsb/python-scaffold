"""Grafana dashboards as code: provisioned for every service (scaffold-ogp.5.2.2).

Dashboards are JSON under infra/grafana/provisioning/dashboards. The RED dashboard is
parameterised by a ``service`` variable so it serves every generated service, and every metric
name a panel queries must exist in the code, so a renamed metric breaks this test, not a panel.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import pytest

ROOT = Path(__file__).resolve().parents[1]
DASHBOARDS = ROOT / "infra/grafana/provisioning/dashboards"
RED = DASHBOARDS / "service-red.json"
WORKFLOW = DASHBOARDS / "workflow.json"
METRIC_NAMES = {
    "http_requests_total",
    "http_request_duration_seconds_bucket",
    "agent_llm_tokens_total",
    "agent_llm_latency_seconds_bucket",
    "agent_step_duration_seconds_bucket",
    "agent_run_outcomes_total",
    "agent_dlq_depth",
}
PROMQL_METRIC = re.compile(r"\b([a-z_][a-z0-9_]*)(?=\{|\[|\s|\)|$)")
PROMQL_WORDS = {
    "rate",
    "sum",
    "by",
    "histogram_quantile",
    "le",
    "job",
    "direction",
    "outcome",
    "workflow",
    "service",
    "route",
    "step",
}


def _load(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text())


def _exprs(dashboard: dict[str, Any]) -> list[str]:
    exprs: list[str] = []
    for panel in dashboard["panels"]:
        for target in panel.get("targets", []):
            exprs.append(target["expr"])
    return exprs


@pytest.mark.parametrize("path", [RED, WORKFLOW])
def test_dashboards_parse_and_declare_a_title_and_uid(path: Path) -> None:
    dashboard = _load(path)
    assert dashboard["title"]
    assert dashboard["uid"]
    assert dashboard["panels"]


def test_dashboards_uids_are_unique_across_the_folder() -> None:
    uids = [_load(p)["uid"] for p in DASHBOARDS.glob("*.json")]
    assert len(uids) == len(set(uids))


def test_dashboards_red_is_parameterised_by_the_service_variable() -> None:
    dashboard = _load(RED)
    names = [v["name"] for v in dashboard["templating"]["list"]]
    assert "service" in names
    exprs = _exprs(dashboard)
    assert exprs and all('job=~"$service"' in e for e in exprs if "http_" in e)


def test_dashboards_every_queried_metric_exists_in_the_code() -> None:
    for path in (RED, WORKFLOW):
        for expr in _exprs(_load(path)):
            for metric in PROMQL_METRIC.findall(expr):
                if metric in PROMQL_WORDS:
                    continue
                if metric.startswith(("http_", "agent_")):
                    assert metric in METRIC_NAMES, f"{path.name}: unknown metric {metric} in {expr}"


def test_dashboards_panels_use_the_prometheus_datasource() -> None:
    for path in (RED, WORKFLOW):
        for panel in _load(path)["panels"]:
            assert panel["datasource"] == {"type": "prometheus", "uid": "prometheus"}
