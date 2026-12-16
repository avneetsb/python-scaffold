"""Agent metrics for the agent runtime (scaffold-7xi.9.5).

Harvested from the workflow sample's agent_metrics.py (scaffold-ogp.5.2.1). Metric names are
a monitoring contract — the DeadLetterDepthHigh alert rule and the workflow dashboard read
them — so they stay unchanged. Metrics sit on the default Prometheus registry, which the
shared factory exposes on /metrics. Labels are bounded by construction: run outcomes must
come from ``RUN_OUTCOMES``, and step names come from the registered workflow, so a client
can never mint new label values.
"""

from __future__ import annotations

from prometheus_client import Counter, Gauge, Histogram

RUN_OUTCOMES = frozenset({"succeeded", "failed", "cancelled", "waiting_approval"})

LLM_TOKENS = Counter(
    "agent_llm_tokens_total",
    "LLM tokens consumed, by direction (prompt or completion).",
    ["direction"],
)
LLM_LATENCY = Histogram(
    "agent_llm_latency_seconds",
    "LLM call latency in seconds.",
    buckets=(0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0, 30.0, 60.0),
)
STEP_DURATION = Histogram(
    "agent_step_duration_seconds",
    "Step duration in seconds, by step name from the registered workflow.",
    ["step"],
    buckets=(0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 15.0, 60.0, 300.0),
)
RUN_OUTCOMES_TOTAL = Counter(
    "agent_run_outcomes_total",
    "Runs ending in each outcome, by workflow name.",
    ["workflow", "outcome"],
)
DLQ_DEPTH = Gauge(
    "agent_dlq_depth",
    "Messages waiting in the dead-letter subject.",
)


def record_llm_call(*, prompt_tokens: int, completion_tokens: int, seconds: float) -> None:
    LLM_TOKENS.labels("prompt").inc(prompt_tokens)
    LLM_TOKENS.labels("completion").inc(completion_tokens)
    LLM_LATENCY.observe(seconds)


def record_step(step: str, *, seconds: float) -> None:
    STEP_DURATION.labels(step).observe(seconds)


def record_run_outcome(workflow: str, outcome: str) -> None:
    if outcome not in RUN_OUTCOMES:
        raise ValueError(f"unknown run outcome '{outcome}'")
    RUN_OUTCOMES_TOTAL.labels(workflow, outcome).inc()


def set_dlq_depth(depth: int) -> None:
    DLQ_DEPTH.set(depth)
