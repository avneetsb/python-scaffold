"""Agent metrics: LLM tokens, latency, step duration, outcomes and DLQ depth (scaffold-7xi.9.5).

Harvested from the workflow sample's test_agent_metrics.py (scaffold-ogp.5.2.1); only the
import repoints to the lib module. The metrics live on the default Prometheus registry,
which the shared factory already exposes on /metrics. Labels are bounded: run outcomes
come from a fixed set, and step names come from the registered workflow, never user input.
"""

from __future__ import annotations

import pytest
from prometheus_client import REGISTRY, generate_latest
from scaffold_agent.metrics import (
    RUN_OUTCOMES,
    record_llm_call,
    record_run_outcome,
    record_step,
    set_dlq_depth,
)


def _value(name: str, labels: dict[str, str] | None = None) -> float:
    value = REGISTRY.get_sample_value(name, labels or {})
    return 0.0 if value is None else value


def test_agent_metrics_llm_call_records_tokens_by_direction_and_latency() -> None:
    before_prompt = _value("agent_llm_tokens_total", {"direction": "prompt"})
    before_completion = _value("agent_llm_tokens_total", {"direction": "completion"})
    before_count = _value("agent_llm_latency_seconds_count")

    record_llm_call(prompt_tokens=40, completion_tokens=6, seconds=0.25)

    assert _value("agent_llm_tokens_total", {"direction": "prompt"}) - before_prompt == 40
    assert _value("agent_llm_tokens_total", {"direction": "completion"}) - before_completion == 6
    assert _value("agent_llm_latency_seconds_count") - before_count == 1


def test_agent_metrics_step_duration_is_labelled_by_step() -> None:
    before = _value("agent_step_duration_seconds_count", {"step": "summarize"})
    record_step("summarize", seconds=1.5)
    assert _value("agent_step_duration_seconds_count", {"step": "summarize"}) - before == 1


def test_agent_metrics_run_outcome_counts_by_bounded_outcome() -> None:
    labels = {"workflow": "research-and-summarize", "outcome": "succeeded"}
    before = _value("agent_run_outcomes_total", labels)
    record_run_outcome("research-and-summarize", "succeeded")
    after = _value("agent_run_outcomes_total", labels)
    assert after - before == 1


def test_agent_metrics_unknown_outcome_is_refused() -> None:
    assert frozenset({"succeeded", "failed", "cancelled", "waiting_approval"}) == RUN_OUTCOMES
    with pytest.raises(ValueError, match="unknown run outcome"):
        record_run_outcome("research-and-summarize", "exploded")


def test_agent_metrics_dlq_depth_is_a_gauge() -> None:
    set_dlq_depth(3)
    assert _value("agent_dlq_depth") == 3
    set_dlq_depth(0)
    assert _value("agent_dlq_depth") == 0


def test_agent_metrics_are_exposed_on_the_default_registry() -> None:
    body = generate_latest().decode()
    for name in (
        "agent_llm_tokens_total",
        "agent_llm_latency_seconds",
        "agent_step_duration_seconds",
        "agent_run_outcomes_total",
        "agent_dlq_depth",
    ):
        assert name in body
