#!/usr/bin/env python3
"""Beads spec + creator for plan/2026-12-12_agentic-scaffold.md.

Usage:
  python3 plan/2026-12-12_agentic-scaffold-beads-spec.py --check   # validate spec only (no bd writes)
  python3 plan/2026-12-12_agentic-scaffold-beads-spec.py --create  # create the tree in bd

Tree: ROOT epic -> phase epics -> feature epics -> leaf beads (depth 4).
Keys must be defined before they are referenced (level-order creation).
On any exception the key->id map is dumped to the ids JSON so a partial run is resolvable.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

PLAN = "plan/2026-12-12_agentic-scaffold.md"
IDS_JSON = Path(__file__).with_name("2026-12-12_agentic-scaffold-ids.json")
DATE = "2026-12-12"
PROGRAM = "agentic-scaffold"
BASE_CTX = f"Plan: {PLAN}. Findings: engram #3585 (blocking/poison-redelivery), #3586 (agentic gap + freeze list)."

EPICS: list[dict] = []  # key,parent,pri,title,what,labels
LEAVES: list[dict] = []


def E(key, parent, pri, title, what, labels=""):
    EPICS.append(dict(key=key, parent=parent, pri=pri, title=title, what=what, labels=labels))


def L(
    key,
    feat,
    pri,
    title,
    what,
    how,
    dod,
    deps="",
    preds="",
    ctx="",
    imp="none known",
    typ="task",
    labels="",
):
    LEAVES.append(
        dict(
            key=key,
            feat=feat,
            pri=pri,
            title=title,
            what=what,
            how=how,
            dod=dod,
            deps=deps.split(),
            preds=preds.split(),
            ctx=ctx,
            imp=imp,
            typ=typ,
            labels=labels,
        )
    )


# ---------------------------------------------------------------- epics
E(
    "ROOT",
    None,
    1,
    "Agentic scaffold: agent-built, agent-run microservice platform for agentic workflows",
    "Scaffold lets one user turn an idea into a well-formed, tested, documented, scalable agentic web product with agents doing all coding.",
)
PH = {
    "P0": "Foundations: architecture decisions and spikes",
    "P1": "Reliability and performance fixes in existing code",
    "P2": "Service foundation: shared service lib, generator, dev experience",
    "P3": "Agent runtime: LLM client, tools, durable workflow engine, workflow-service, evals",
    "P4": "Observability, performance budgets, scale proof",
    "P5": "Agent-native SDLC: operating model, intake, research, breakdown, autonomy tooling",
    "P6": "Quality gates: coverage, architecture fitness, contracts, CI speed",
    "P7": "Frontend: agent UI, typed client, e2e, catalog freeze",
    "P8": "Web deployment and security",
    "P9": "Docs diet, generated docs, architecture docs",
    "P10": "Validation: dogfood product and final verification",
}
for i, (k, t) in enumerate(PH.items()):
    E(k, "ROOT", 1 if i < 6 else 2, f"Phase {i}: {t}", t, f"phase-{i}")

FE = {  # feature key -> (phase, title)
    "F0": ("P0", "Architecture decisions"),
    "F1a": ("P1", "ml-service non-blocking inference"),
    "F1b": ("P1", "Queue resilience: backoff, DLQ, idempotency"),
    "F1c": ("P1", "Runtime hardening: worker split, uvicorn, http, db"),
    "F2a": ("P2", "scaffold-service shared library"),
    "F2b": ("P2", "Migrate existing services onto scaffold-service"),
    "F2c": ("P2", "Service generator (make new-service)"),
    "F2d": ("P2", "Developer experience: doctor, dev watch, scale-ready compose"),
    "F3a": ("P3", "LLM client"),
    "F3b": ("P3", "Tools, prompts, agent threat model"),
    "F3c": ("P3", "Run model: state machine, events, store"),
    "F3d": ("P3", "Workflow engine"),
    "F3e": ("P3", "Live streaming of runs"),
    "F3f": ("P3", "workflow-service deployable"),
    "F3g": ("P3", "Eval harness"),
    "F4a": ("P4", "Correlation and structured logging"),
    "F4b": ("P4", "Metrics, dashboards, alerts"),
    "F4c": ("P4", "Performance budgets and scale proof"),
    "F5a": ("P5", "Agent operating model and instruction consolidation"),
    "F5b": ("P5", "Research and reuse"),
    "F5c": ("P5", "Intake, spec and acceptance"),
    "F5d": ("P5", "Breakdown and autonomy tooling"),
    "F6a": ("P6", "Coverage and architecture fitness"),
    "F6b": ("P6", "Contract and property tests"),
    "F6c": ("P6", "CI speed and security scanning"),
    "F7a": ("P7", "Design-system freeze and bundle budget"),
    "F7b": ("P7", "Typed API client"),
    "F7c": ("P7", "Agent UI"),
    "F7d": ("P7", "End-to-end smoke"),
    "F8a": ("P8", "Production compose, TLS, hardening"),
    "F8b": ("P8", "Auth and rate limits"),
    "F8c": ("P8", "Ops: backup, deploy, rollback"),
    "F9a": ("P9", "Docs diet"),
    "F9b": ("P9", "Generated and verified docs"),
    "F9c": ("P9", "Architecture docs"),
    "F10a": ("P10", "Dogfood product built by agents from an idea"),
    "F10b": ("P10", "Final verification and review"),
}
for k, (ph, t) in FE.items():
    E(
        k,
        ph,
        1 if ph in ("P0", "P1", "P2", "P3", "P4", "P5") else 2,
        t,
        f"{t} delivered and verified.",
    )

# ---------------------------------------------------------------- P0 decisions
D = "decision"
L(
    "d_llm",
    "F0",
    1,
    "Decide: LLM gateway = thin OpenAI-compatible client (one endpoint)",
    "ADR records the single LLM access pattern.",
    "Append ADR to docs/adr/ADR.md: one OpenAI-compatible base URL (LLM_BASE_URL/LLM_API_KEY/LLM_MODEL), no LiteLLM; local oMLX or cloud swap by env. Default reversible (class R).",
    "grep -q 'LLM gateway' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    typ=D,
    labels="decision",
)
L(
    "d_engine",
    "F0",
    1,
    "Decide: workflow engine = in-house Postgres + JetStream state machine",
    "ADR records engine choice and graduation triggers to Temporal.",
    "ADR: runs/steps/events in Postgres, dispatch via JetStream, idempotent steps; list measurable triggers (timers>24h, fan-out>1k steps, multi-region) that justify Temporal.",
    "grep -q 'Workflow engine' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    typ=D,
    labels="decision",
)
L(
    "d_secrets",
    "F0",
    1,
    "Decide: secrets = wire OpenBao via startup overlay (or drop it)",
    "ADR resolves the dead OpenBaoClient / in-memory dev OpenBao inconsistency.",
    "Evidence: libs/scaffold-config OpenBaoClient has no caller in services; openbao runs -dev (in-memory). Default: wire overlay in scaffold-service settings, file storage in prod override; alt: drop container and use env_file.",
    "grep -q 'Secrets' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    typ=D,
    labels="decision",
    imp="Choice changes compose topology (one container fewer if dropped).",
)
L(
    "d_obs",
    "F0",
    1,
    "Decide: observability = correlation id + run store as trace; OTel deferred",
    "ADR records tracing approach and OTel adoption trigger.",
    "ADR: correlation id across HTTP/NATS/logs; runs+steps+events tables are the agent trace; adopt OpenTelemetry+Tempo only when a request chain spans >3 services.",
    "grep -q 'Observability' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    typ=D,
    labels="decision",
)
L(
    "d_deploy",
    "F0",
    1,
    "Decide: web deployment = single-host Compose prod profile + Traefik TLS + API-key auth",
    "ADR amends architecture scope so auth and deployment are in scope.",
    "ADR amends ARCHITECTURE.md out-of-scope list (auth, deploy). Needs owner inputs: target host, domain, ACME email (HUMAN GATE H1). Unattended agents record defaults and keep F8 beads blocked on H1 inputs.",
    "grep -q 'Web deployment' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    typ=D,
    labels="decision",
    imp="ADR closes with recorded defaults; H1 (host, domain, credentials) gates only dp_tls and ops_deploy live steps.",
)
L(
    "d_catalog",
    "F0",
    2,
    "Decide: design-system catalog frozen; new UI only under src/components/ui",
    "ADR records the freeze policy for the 209-component catalog.",
    "ADR: catalog (425 files, ~1.8MB, generated) is read-only reference; no new catalog entries; storybook build moves to nightly tier.",
    "grep -q 'catalog freeze' -i docs/adr/ADR.md && python3 scripts/verify_docs.py",
    typ=D,
    labels="decision",
)
L(
    "s_memory",
    "F0",
    3,
    "Spike: does agent memory/retrieval need a vector store (pgvector) now?",
    "A decision note states pgvector-now vs defer with evidence.",
    "Check timescale image pg16 oss for pgvector availability; compare against one-DB rule; write note, no code.",
    "test -s docs/architecture/spikes/agent-memory.md && grep -qiE 'decision: (adopt|defer)' docs/architecture/spikes/agent-memory.md",
    typ="spike",
)

# ---------------------------------------------------------------- P1
L(
    "ml_thread",
    "F1a",
    1,
    "ml-service: run MLflow calls off the event loop",
    "/train, /predict, /health no longer block the event loop.",
    "services/ml-service/src/ml_service/main.py: wrap ops.log_run/load_latest and training in asyncio.to_thread. Add test with a slow fake ops proving /health returns while /train sleeps.",
    "uv run pytest services/ml-service/tests/test_api.py -k nonblocking -q",
    ctx="Finding: engram #3585; main.py handlers are async def calling sync MLflow.",
)
L(
    "ml_cache",
    "F1a",
    1,
    "ml-service: cache loaded model with TTL, invalidate on train",
    "/predict avoids a registry round-trip per request.",
    "In-memory LinearModel cache (ML_MODEL_TTL_S default 30), cleared by /train; test counts load_latest calls.",
    "uv run pytest services/ml-service/tests -k model_cache -q",
    deps="ml_thread",
)
L(
    "q_backoff",
    "F1b",
    1,
    "scaffold-queue: bounded redelivery with nak delay backoff",
    "A failing handler is redelivered at most max_deliver times with growing delay.",
    "libs/scaffold-queue/src/scaffold_queue/consumer.py: consumer config max_deliver (default 5), msg.nak(delay=backoff[n]); expose via ctor; unit test with fake js/msg.",
    "uv run pytest libs/scaffold-queue/tests -k backoff -q",
    ctx="Finding: _handle uses bare msg.nak(); no max_deliver (engram #3585).",
)
L(
    "q_dlq",
    "F1b",
    1,
    "scaffold-queue: dead-letter subject after max_deliver",
    "Poison messages land in events.dlq instead of looping forever.",
    "On final delivery attempt publish payload+error headers to <stream>.dlq and term() the message; producer.ensure_stream also creates the DLQ subject.",
    "uv run pytest libs/scaffold-queue/tests -k dlq -q",
    deps="q_backoff",
)
L(
    "q_idem",
    "F1b",
    1,
    "scaffold-queue: idempotency guard for at-least-once handlers",
    "Handlers can skip already-processed message ids.",
    "Add SeenStore protocol + in-memory impl + Redis impl using scaffold-cache (SETNX with TTL); EventConsumer accepts dedupe=SeenStore.",
    "uv run pytest libs/scaffold-queue/tests -k idempotent -q",
)
L(
    "q_integ",
    "F1b",
    2,
    "Integration test: poison message ends in DLQ against live stack",
    "End-to-end proof of backoff+DLQ on real JetStream.",
    "services/example-service/tests/test_integration.py: publish bad payload, assert DLQ count==1 and no further redelivery.",
    "RUN_INTEGRATION=1 uv run pytest services/example-service/tests/test_integration.py -k poison -q",
    deps="q_dlq",
    imp="Needs live stack: make up.",
)
L(
    "h_worker",
    "F1c",
    1,
    "example-service: move consumer into separate worker process",
    "API process no longer shares its event loop with message handling.",
    "Add example_service/worker.py entrypoint; AppState starts consumer only when RUN_CONSUMER_IN_API=1 (default 0); compose service example-worker (same image).",
    "uv run pytest services/example-service/tests -k worker -q && docker compose config --services | grep -x example-worker",
    ctx="Finding: AppState.startup spawns run_consumer in API process (deps.py).",
)
L(
    "h_uvicorn",
    "F1c",
    2,
    "Make uvicorn runtime flags env-driven in both service images",
    "Workers, concurrency limit and graceful shutdown are configured not implicit.",
    "Dockerfile CMD: UVICORN_WORKERS, --limit-concurrency, --timeout-graceful-shutdown; ml-service CMD currently lacks them.",
    "uv run pytest tests/test_runtime_flags.py -q",
)
L(
    "h_http",
    "F1c",
    1,
    "scaffold-http: per-phase timeouts and bounded jittered retries",
    "HTTP client calls cannot hang and retry only idempotent requests.",
    "libs/scaffold-http/src/scaffold_http/client.py: httpx.Timeout(connect/read/write/pool), retry(max=2, exp backoff+jitter) for GET/HEAD/PUT/DELETE; tests with MockTransport.",
    "uv run pytest libs/scaffold-http/tests -k retry -q",
)
L(
    "h_db",
    "F1c",
    2,
    "scaffold-db: pool_pre_ping, recycle and statement_timeout",
    "DB pool survives dropped connections and runaway queries.",
    "libs/scaffold-db/src/scaffold_db/engine.py: pool_pre_ping=True, pool_recycle, connect_args server_settings statement_timeout; unit test inspects engine options.",
    "uv run pytest libs/scaffold-db/tests -k timeout -q",
)

# ---------------------------------------------------------------- P2
L(
    "s_skel",
    "F2a",
    1,
    "Create libs/scaffold-service skeleton in the uv workspace",
    "New shared lib importable and tested.",
    "libs/scaffold-service/{pyproject.toml,src/scaffold_service/__init__.py,tests}; add to root dev group + tool.uv.sources; uv lock.",
    "uv sync --frozen && uv run python -c 'import scaffold_service' && uv run pytest libs/scaffold-service -q",
)
L(
    "s_settings",
    "F2a",
    1,
    "scaffold-service: typed env settings loader with OpenBao overlay hook",
    "One settings helper replaces per-service _env() copies.",
    "Dataclass-from-env base (types, defaults, required) + optional async OpenBao overlay per d_secrets ADR.",
    "uv run pytest libs/scaffold-service -k settings -q",
    deps="s_skel d_secrets",
    ctx="Duplicate today: services/example-service/src/example_service/config.py _env().",
)
L(
    "s_logging",
    "F2a",
    1,
    "scaffold-service: shared configure_logging (stderr + async Loki)",
    "Logging setup lives once in the lib.",
    "Move configure_logging from example_service/main.py; add JSON formatter option and service label param.",
    "uv run pytest libs/scaffold-service -k logging -q",
    deps="s_skel",
)
L(
    "s_factory",
    "F2a",
    1,
    "scaffold-service: create_service_app factory (lifespan, errors, metrics, health)",
    "One factory yields a service with /health/live, /health/ready, /metrics, error handlers.",
    "Move MetricsMiddleware/metrics_response and error handlers from example_service; lifespan hooks list; readiness checks pluggable.",
    "uv run pytest libs/scaffold-service -k factory -q",
    deps="s_settings s_logging",
)
L(
    "m_example",
    "F2b",
    1,
    "Migrate example-service onto scaffold-service",
    "example-service has no duplicated settings/logging/metrics code.",
    "Replace local config/logging/metrics with lib imports; behaviour unchanged.",
    "uv run pytest services/example-service -q && ! grep -rn 'def _env' services/*/src",
    deps="s_factory",
)
L(
    "m_ml",
    "F2b",
    1,
    "Migrate ml-service onto scaffold-service",
    "ml-service uses the same factory, health endpoints and metrics.",
    "Adopt create_service_app; keep MlflowOps protocol; add /metrics.",
    "uv run pytest services/ml-service -q",
    deps="s_factory ml_cache",
)
L(
    "m_docker",
    "F2b",
    2,
    "Single parameterised Dockerfile for all Python services",
    "Per-service Dockerfile duplication removed.",
    "infra/docker/python-service.Dockerfile with ARG SERVICE; update compose build args; delete services/*/Dockerfile.",
    "docker compose build example-service ml-service && ! ls services/*/Dockerfile",
    deps="m_example m_ml h_uvicorn",
)
L(
    "m_schema",
    "F2b",
    2,
    "Schema-per-service with per-service Alembic version table",
    "Services share one Postgres without migration collisions.",
    "migrations/env.py: version_table_schema=<service>, search_path; postgres-init creates schemas.",
    "uv run pytest services/example-service/tests -k schema -q",
    deps="m_example",
)
L(
    "g_tmpl",
    "F2c",
    1,
    "Generator: service template directory",
    "A complete service skeleton template exists.",
    "templates/service/ with pyproject, src/<pkg>/{main,config,api}.py, tests (incl. loop-lag + openapi snapshot placeholders), alembic env, README, compose.yml.tmpl.",
    "uv run pytest tests/test_new_service.py -k template_complete -q",
    deps="m_example m_docker",
)
L(
    "g_script",
    "F2c",
    1,
    "Generator: scripts/new_service.py renders template and registers workspace",
    "One command creates a service and registers it in the uv workspace.",
    "Render with string.Template; add to workspace sources/dev group; run uv lock.",
    "uv run pytest tests/test_new_service.py -k renders -q",
    deps="g_tmpl",
)
L(
    "g_compose",
    "F2c",
    1,
    "Generator: compose include + Traefik route auto-registration",
    "New service is routable at /<name> with healthcheck after generation.",
    "Append include to root docker-compose.yml; services/<name>/compose.yml has labels, healthcheck on /health/live, depends_on.",
    "uv run pytest tests/test_new_service.py -k compose_valid -q",
    deps="g_script",
)
L(
    "g_verify",
    "F2c",
    1,
    "Generator: generated service passes lint, mypy and its tests",
    "Generated output is green out of the box.",
    "Slow-marked test generates into tmp copy and runs ruff, mypy and pytest on it.",
    "uv run pytest tests/test_new_service.py -k generated_passes -q",
    deps="g_compose",
)
L(
    "g_make",
    "F2c",
    2,
    "make new-service name=<x> target",
    "Agents invoke the generator by one documented command.",
    "Makefile target + help text + docs/guides/EXTENDING.md pointer.",
    "make -n new-service name=demo | grep -q new_service.py",
    deps="g_verify",
)
L(
    "x_doctor",
    "F2d",
    2,
    "make doctor: environment and port preflight",
    "Agents detect missing tools and known port clashes (6379, 5000) before failing.",
    "scripts/doctor.py checks docker, uv, pnpm, node version, free ports; --self-test mode.",
    "python3 scripts/doctor.py --self-test",
)
L(
    "x_dev",
    "F2d",
    3,
    "make dev: compose watch hot-reload for services",
    "Source edits sync into running containers.",
    "develop.watch sync/rebuild rules for services and ui-app.",
    "docker compose config | grep -c 'watch:'",
    preds="m_docker",
)
L(
    "x_scale",
    "F2d",
    1,
    "Make compose services scalable: drop container_name and fixed host ports",
    "docker compose --scale works for app services.",
    "12 container_name entries currently block scaling; app services reach traefik only.",
    "uv run pytest tests/test_compose_scalable.py -q",
    deps="g_compose",
    ctx="Measured: grep -c container_name docker-compose.yml = 12.",
)

# ---------------------------------------------------------------- P3
L(
    "a_skel",
    "F3a",
    1,
    "Create libs/scaffold-agent skeleton",
    "Agent runtime lib importable and tested.",
    "libs/scaffold-agent with pyproject, src/scaffold_agent, tests; register in workspace.",
    "uv sync --frozen && uv run python -c 'import scaffold_agent' && uv run pytest libs/scaffold-agent -q",
    deps="s_skel",
)
L(
    "a_llm",
    "F3a",
    1,
    "scaffold-agent: async chat-completions client on pooled scaffold-http",
    "Typed LLM calls with usage capture and configured pooling.",
    "OpenAI-compatible request/response models, LLM_BASE_URL/LLM_API_KEY/LLM_MODEL from settings, token usage returned.",
    "uv run pytest libs/scaffold-agent -k llm_client -q",
    deps="a_skel d_llm h_http",
)
L(
    "a_stream",
    "F3a",
    1,
    "scaffold-agent: streaming completions (SSE parse)",
    "Token stream is yielded as typed deltas.",
    "Parse data: lines, handle [DONE], mid-stream errors, cancellation.",
    "uv run pytest libs/scaffold-agent -k stream -q",
    deps="a_llm",
)
L(
    "a_limit",
    "F3a",
    2,
    "scaffold-agent: global concurrency and RPM/TPM limiter",
    "LLM calls respect provider and local-model capacity.",
    "Semaphore + token-bucket limiter configured by env; metrics hook.",
    "uv run pytest libs/scaffold-agent -k limiter -q",
    deps="a_llm",
)
L(
    "a_fake",
    "F3a",
    1,
    "scaffold-agent.testing: FakeLLM and cassette record/replay",
    "Workflows are testable deterministically without a live model.",
    "FakeLLM scripted responses; cassette JSON recorded by live runs and replayed in tests.",
    "uv run pytest libs/scaffold-agent -k cassette -q",
    deps="a_llm",
)
L(
    "t_registry",
    "F3b",
    1,
    "scaffold-agent: typed tool registry with allowlist, timeout and output cap",
    "Tools are declared with pydantic schemas and only allowlisted tools can run.",
    "Registry, per-workflow allowlist, per-tool timeout, max output bytes.",
    "uv run pytest libs/scaffold-agent -k tools -q",
    deps="a_skel",
)
L(
    "t_http",
    "F3b",
    1,
    "scaffold-agent: http_fetch tool with SSRF guard",
    "Agents cannot reach private ranges or metadata endpoints.",
    "Block RFC1918, loopback, link-local, metadata IPs after DNS resolve; domain allowlist option.",
    "uv run pytest libs/scaffold-agent -k ssrf -q",
    deps="t_registry h_http",
)
L(
    "t_prompts",
    "F3b",
    2,
    "scaffold-agent: versioned prompt registry",
    "Prompts live as files and the version hash is recorded per step.",
    "prompts/<name>/vN.md loader, content hash, template vars validation.",
    "uv run pytest libs/scaffold-agent -k prompts -q",
    deps="a_skel",
)
L(
    "t_threat",
    "F3b",
    2,
    "Write docs/architecture/AGENT_SECURITY.md threat model",
    "Prompt injection, tool abuse, secret leakage, cost abuse and mitigations are documented.",
    "Map each threat to a concrete control (allowlist, SSRF guard, budgets, no secrets in prompts).",
    "test -s docs/architecture/AGENT_SECURITY.md && python3 scripts/verify_docs.py",
    deps="t_http",
)
L(
    "r_machine",
    "F3c",
    1,
    "scaffold-agent: pure run/step state machine",
    "Legal transitions are enforced in one place.",
    "States pending/running/waiting_approval/succeeded/failed/cancelled; guard illegal transitions.",
    "uv run pytest libs/scaffold-agent -k state_machine -q",
    deps="a_skel d_engine",
)
L(
    "r_events",
    "F3c",
    1,
    "scaffold-agent: versioned run event schema",
    "All run activity is one typed append-only event stream.",
    "Events run.created, step.started, token, tool.called, step.succeeded, approval.requested, run.failed; schema_version field.",
    "uv run pytest libs/scaffold-agent -k events -q",
    deps="r_machine",
)
L(
    "r_store",
    "F3c",
    1,
    "scaffold-agent: RunStore protocol with in-memory implementation",
    "Engine is testable without a database.",
    "Protocol: create_run, append_event, claim_step, complete_step; in-memory impl for tests.",
    "uv run pytest libs/scaffold-agent -k store_memory -q",
    deps="r_events",
)
L(
    "w_define",
    "F3d",
    1,
    "scaffold-agent: @workflow/@step definition API",
    "Workflows are plain Python with declared retries, timeout and idempotency keys.",
    "Decorators building a step graph; validation at import without IO.",
    "uv run pytest libs/scaffold-agent -k workflow_define -q",
    deps="r_store t_registry",
)
L(
    "w_exec",
    "F3d",
    1,
    "scaffold-agent: executor with deterministic resume",
    "Completed steps are skipped after restart; only the failed step reruns.",
    "Executor reads event history, skips finished steps, retries per policy.",
    "uv run pytest libs/scaffold-agent -k resume -q",
    deps="w_define a_fake",
)
L(
    "w_budget",
    "F3d",
    1,
    "scaffold-agent: run budget guard (steps, tokens, cost, wall-clock)",
    "A runaway agent loop stops with budget_exceeded.",
    "Budgets per workflow and global defaults; checked before each step/LLM call.",
    "uv run pytest libs/scaffold-agent -k budget -q",
    deps="w_exec",
)
L(
    "w_hitl",
    "F3d",
    2,
    "scaffold-agent: human-approval step",
    "A workflow can pause for approve/reject and resume.",
    "approval step -> waiting_approval; approve/reject API on the store; timeout policy.",
    "uv run pytest libs/scaffold-agent -k approval -q",
    deps="w_exec",
)
L(
    "w_dispatch",
    "F3d",
    1,
    "scaffold-agent: JetStream dispatch adapter with dedupe and DLQ failure path",
    "Step execution is distributed via the queue with at-least-once safety.",
    "step.requested events consumed by EventConsumer with SeenStore; DLQ marks run failed.",
    "uv run pytest libs/scaffold-agent -k dispatch -q",
    deps="w_exec q_dlq q_idem",
)
L(
    "sse_helper",
    "F3e",
    1,
    "scaffold-service: SSE response helper",
    "Services stream events with heartbeat, disconnect handling and Last-Event-ID.",
    "StreamingResponse wrapper, 15s heartbeat, cancel on disconnect.",
    "uv run pytest libs/scaffold-service -k sse -q",
    deps="s_factory",
)
L(
    "fanout",
    "F3e",
    1,
    "scaffold-agent: live event fan-out over NATS core with store replay",
    "Late subscribers replay persisted events then follow live ones.",
    "Publish runs.<id>.events; subscriber merges store replay by event seq.",
    "uv run pytest libs/scaffold-agent -k fanout -q",
    deps="r_store sse_helper",
)
L(
    "ws_gen",
    "F3f",
    1,
    "Generate services/workflow-service via the generator",
    "workflow-service exists and is green; dogfoods make new-service.",
    "make new-service name=workflow-service; commit unmodified generator output first.",
    "uv run pytest services/workflow-service -q",
    deps="g_make a_skel",
)
L(
    "ws_db",
    "F3f",
    1,
    "workflow-service: runs/steps/events tables, migration and SqlRunStore",
    "Runs persist in Postgres under the workflow schema.",
    "SQLAlchemy models, Alembic migration, indexes on (run_id, seq) and status.",
    "uv run pytest services/workflow-service -k sqlstore -q",
    deps="ws_gen r_store m_schema",
)
L(
    "ws_api",
    "F3f",
    1,
    "workflow-service: Run API (create/get/list/cancel/approve/events SSE)",
    "Clients start runs and watch them live through OpenAPI-documented endpoints.",
    "POST /runs, GET /runs, GET /runs/{id}, POST /runs/{id}/cancel, POST /runs/{id}/approve, GET /runs/{id}/events (SSE).",
    "uv run pytest services/workflow-service -k runs_api -q",
    deps="ws_db w_hitl fanout",
)
L(
    "ws_worker",
    "F3f",
    1,
    "workflow-service: worker entrypoint, compose service and Traefik route",
    "Workers execute steps in a separate process; API reachable at /workflows.",
    "python -m workflow_service.worker; compose workflow-worker; scalable replicas.",
    "docker compose config --services | grep -x workflow-worker && uv run pytest services/workflow-service -k worker -q",
    deps="ws_api w_dispatch x_scale",
)
L(
    "ws_ref",
    "F3f",
    2,
    "workflow-service: reference workflow research-and-summarize",
    "One end-to-end agentic example proves LLM + tool + approval path.",
    "Steps: fetch (http_fetch), summarize (LLM), optional approval; tests with FakeLLM cassettes.",
    "uv run pytest services/workflow-service -k reference_workflow -q",
    deps="ws_worker t_prompts w_budget",
)
L(
    "e_runner",
    "F3g",
    1,
    "Eval runner over cassettes (make eval)",
    "Workflow behaviour regressions are caught offline and deterministically.",
    "tests/evals/ runner loading case files {input, cassette, expectations}; make eval.",
    "make eval",
    deps="ws_ref",
)
L(
    "e_golden",
    "F3g",
    2,
    "Golden eval cases: success, tool failure, budget exceeded, approval, resume",
    "Core agent behaviours are pinned by at least five cases.",
    "Author five case files with cassettes.",
    "make eval | grep -E '(^| )[5-9][0-9]* passed'",
    deps="e_runner",
)
L(
    "e_live",
    "F3g",
    3,
    "Optional live-LLM smoke (make eval-live), gated on key",
    "Owner can validate against a real model when a key is provided.",
    "Runs the same cases with LLM_LIVE=1; skipped with clear message if no key. HUMAN GATE H2: LLM key.",
    "make -n eval-live | grep -q LLM_LIVE",
    deps="e_runner",
    labels="human-gate",
    imp="Human gate H2: provider/API key is owner-supplied.",
)

# ---------------------------------------------------------------- P4
L(
    "c_corr",
    "F4a",
    1,
    "Correlation id: contextvar, HTTP middleware, scaffold-http propagation",
    "One id follows a request across services.",
    "X-Correlation-ID accepted/generated by factory; client adds it to outbound calls; added to log records.",
    "uv run pytest libs/scaffold-service libs/scaffold-http -k correlation -q",
    deps="s_factory d_obs h_http",
)
L(
    "c_nats",
    "F4a",
    1,
    "Correlation id over NATS headers (producer and consumer)",
    "Event-driven hops keep the same id.",
    "Producer sets header; consumer restores contextvar; round-trip test.",
    "uv run pytest libs/scaffold-queue -k correlation_roundtrip -q",
    deps="c_corr",
)
L(
    "c_logs",
    "F4a",
    2,
    "Standard structured log fields: service, correlation_id, run_id, step_id",
    "Logs are queryable per run in Loki.",
    "JSON formatter fields + Loki label set documented in docs/guides/DEVELOPMENT.md.",
    "uv run pytest libs/scaffold-service -k log_fields -q",
    deps="c_corr s_logging",
)
L(
    "o_metrics",
    "F4b",
    1,
    "Agent metrics: LLM tokens/latency, step duration, run outcomes, DLQ depth",
    "Agent behaviour is measurable.",
    "Prometheus counters/histograms with bounded labels; exposed on workflow-service /metrics.",
    "uv run pytest services/workflow-service -k agent_metrics -q",
    deps="ws_ref",
)
L(
    "o_dash",
    "F4b",
    2,
    "Grafana dashboards as code: generic service RED + workflow dashboard",
    "Dashboards provision automatically for every generated service.",
    "infra/grafana/provisioning/dashboards: service-red.json using service label, workflow.json.",
    "uv run pytest tests/test_dashboards.py -q",
    deps="o_metrics",
)
L(
    "o_alerts",
    "F4b",
    3,
    "Prometheus alert rules (DLQ depth, p95 over budget, 5xx rate) validated by promtool",
    "Rules exist and parse.",
    "infra/prometheus/rules.yml wired in prometheus.yml; promtool check rules in CI.",
    'docker run --rm --entrypoint promtool -v "$PWD/infra/prometheus:/p" prom/prometheus:v3.17.0 check rules /p/rules.yml',
    deps="o_metrics",
)
L(
    "p_budget",
    "F4c",
    1,
    "Load budgets file and failing p95 gate in load reporter",
    "Performance regressions fail make load-test.",
    "tests/load/budgets.json per endpoint; reporter exits non-zero on breach; unit-test evaluator.",
    "uv run pytest tests/load/test_budget.py -q",
)
L(
    "p_wfload",
    "F4c",
    2,
    "Locust profile for workflow-service (create run + SSE follow, fake LLM)",
    "Agent API throughput is measured.",
    "tests/load/locustfile_workflow.py; make load-test PROFILE=workflow; LLM_MODE=fake.",
    "make load-test PROFILE=workflow",
    deps="ws_ref p_budget",
    imp="Needs live stack.",
)
L(
    "p_scale",
    "F4c",
    1,
    "Scale proof: 2 replicas behind Traefik pass the load profile",
    "Horizontal scaling is demonstrated, not assumed.",
    "docker compose up -d --scale example-service=2 --scale workflow-worker=2 --wait; run load profile.",
    'docker compose up -d --scale example-service=2 --wait && make load-test && test "$(docker compose ps example-service --format json | wc -l)" -ge 2',
    deps="x_scale p_budget",
    imp="Needs live stack.",
)
L(
    "p_pool",
    "F4c",
    1,
    "Connection budget checker: replicas x pool size <= Postgres max_connections",
    "Rule 4 (explicit pools) is enforced in aggregate.",
    "scripts/check_pool_budget.py reads compose + env and fails when sum exceeds budget.",
    "uv run pytest tests/test_pool_budget.py -q",
    deps="x_scale",
)
L(
    "p_index",
    "F4c",
    2,
    "Index review for runs/items/metrics queries with EXPLAIN evidence",
    "Hot queries use indexes.",
    "Migration adding indexes; test asserts index presence via metadata.",
    "uv run pytest services/workflow-service services/example-service -k indexes -q",
    deps="ws_db",
)
L(
    "p_base",
    "F4c",
    2,
    "Record performance baseline in docs/PERFORMANCE.md",
    "Budgets trace to measured numbers.",
    "Doc with p50/p95/p99 per endpoint and report artifact path from a real run.",
    "grep -q 'p95' docs/PERFORMANCE.md && python3 scripts/verify_docs.py",
    deps="p_scale p_wfload",
)

# ---------------------------------------------------------------- P5
L(
    "op_skilllint",
    "F5a",
    1,
    "scripts/check_skills.py: validate repo skills",
    "Skill files are well-formed and reference real commands.",
    "Checks frontmatter name/description, referenced make targets/scripts exist.",
    "uv run pytest tests/test_check_skills.py -q && python3 scripts/check_skills.py",
)
L(
    "op_model",
    "F5a",
    1,
    "Write docs/guides/AGENT_OPERATING_MODEL.md",
    "Agents know exactly what they may decide, what needs the owner, and how work flows.",
    "Contract: decision classes R/X/S, named human gates H1-H4, escalation, never-do list, idea->done loop, branch/commit policy.",
    "test -s docs/guides/AGENT_OPERATING_MODEL.md && python3 scripts/verify_docs.py",
)
L(
    "op_consol",
    "F5a",
    1,
    "Consolidate agent instruction files into one canonical AGENTS.md",
    "CLAUDE.md and copilot-instructions no longer duplicate AGENTS.md.",
    "Measured: AGENTS.md 243 lines, CLAUDE.md 152, large overlap. Keep repo guide + beads block once; others point to it.",
    "uv run pytest tests/test_agent_instructions.py -q",
    deps="op_model",
)
L(
    "op_dod",
    "F5a",
    1,
    "Write docs/guides/DEFINITION_OF_DONE.md catalog by change type",
    "Every change type has exact, runnable completion commands.",
    "Rows: library, service, API change, migration, UI, workflow, perf-sensitive, docs, deploy.",
    "uv run pytest tests/test_dod_catalog.py -q",
    deps="op_model",
)
L(
    "r_index",
    "F5b",
    1,
    "scripts/gen_libs_index.py -> docs/LIBS_INDEX.md",
    "Agents find existing helpers before writing new ones.",
    "Generate from each lib __all__ and docstrings; --check mode for CI drift.",
    "python3 scripts/gen_libs_index.py --check",
    deps="s_factory",
)
L(
    "r_skill",
    "F5b",
    1,
    "Skill: research-and-reuse",
    "Before any new code agents search libs index, gitnexus/codegraph and docs, and cite hits.",
    ".agents/skills/research-and-reuse/SKILL.md with order of search, citation rules, fetch budget.",
    "python3 scripts/check_skills.py",
    deps="op_skilllint r_index",
)
L(
    "i_tmpl",
    "F5c",
    1,
    "docs/templates/SPEC_TEMPLATE.md and docs/specs/ directory",
    "A product idea has one canonical spec shape.",
    "Sections: Problem, Users, Outcomes, Non-goals, Acceptance scenarios (Given/When/Then), NFR budgets, Risks, Open questions with defaults.",
    "test -f docs/templates/SPEC_TEMPLATE.md && test -f docs/specs/README.md",
)
L(
    "i_check",
    "F5c",
    1,
    "verify_docs: every docs/specs/*.md has required sections",
    "Incomplete specs fail the docs gate.",
    "Extend scripts/verify_docs.py with spec section check.",
    "uv run pytest tests/test_verify_docs_specs.py -q && python3 scripts/verify_docs.py",
    deps="i_tmpl",
)
L(
    "i_skill",
    "F5c",
    1,
    "Skill: intake (idea -> clarified spec)",
    "One-line ideas become specs after one batched question round with recommended defaults.",
    "Skill uses research-and-reuse, asks all open questions once, applies defaults for R-class gaps, writes docs/specs/<slug>.md, derives NFR budgets.",
    "python3 scripts/check_skills.py",
    deps="op_skilllint i_tmpl r_skill op_model",
)
L(
    "i_accept",
    "F5c",
    1,
    "make accept SPEC=<slug>: run a spec's acceptance scenarios",
    "Owner sees pass/fail evidence per acceptance scenario.",
    "pytest markers acceptance and spec_<slug>; runner prints scenario table.",
    "uv run pytest tests/test_accept_runner.py -q",
    deps="i_check",
)
L(
    "i_runbook",
    "F5c",
    2,
    "Write docs/guides/IDEA_TO_PRODUCT.md runbook",
    "The exact agent flow with the only human touchpoints is documented.",
    "Flow: idea -> intake -> spec approval (H4-lite) -> plan-from-spec -> build via generators -> accept -> demo.",
    "test -s docs/guides/IDEA_TO_PRODUCT.md && python3 scripts/verify_docs.py",
    deps="i_accept op_model",
)
L(
    "r_plan",
    "F5d",
    1,
    "Skill: plan-from-spec (spec -> beads tree with DoD patterns)",
    "Specs decompose into atomic beads whose DoD derive from acceptance scenarios.",
    "Wraps global plan-beads; DoD pattern table: API->openapi snapshot+test, service->generator, UI->vitest+e2e, perf->budget, migration->up/down test.",
    "python3 scripts/check_skills.py",
    deps="i_skill op_dod",
)
L(
    "r_newwork",
    "F5d",
    2,
    "Skill: scaffold-new-work (service and workflow runbooks)",
    "Agents create services/workflows only via generators and conventions.",
    "Runbook for make new-service, adding @workflow, wiring UI client, adding dashboards.",
    "python3 scripts/check_skills.py",
    deps="op_skilllint g_make ws_ref",
)
L(
    "au_hooks",
    "F5d",
    1,
    "Git hooks: ruff, staged prettier and secret scan (make hooks)",
    "Bad commits are blocked locally.",
    "scripts/hooks/pre-commit + core.hooksPath install; never bypass with --no-verify.",
    "uv run pytest tests/test_hooks.py -q",
)
L(
    "au_gates",
    "F5d",
    2,
    "scripts/changed_gates.py: changed paths -> minimal gate set",
    "Agents run the smallest sufficient checks for fast feedback.",
    "Map path globs to make targets; --print and --run.",
    "uv run pytest tests/test_changed_gates.py -q",
)
L(
    "au_ctx",
    "F5d",
    2,
    "make agent-context + session-start hooks for codex/cursor/claude",
    "Every agent session starts oriented: ready beads, git status, last verify result, service list.",
    "Compact script; wire in .codex/hooks.json, .cursor/hooks.json, .claude/settings.json.",
    "uv run pytest tests/test_agent_context.py -q",
    deps="op_consol",
)
L(
    "au_adr",
    "F5d",
    3,
    "make adr TITLE=...: scaffold ADR entry and index row",
    "Recording a decision is one command.",
    "Append next-numbered section to docs/adr/ADR.md from template.",
    "uv run pytest tests/test_adr_scaffold.py -q",
)
L(
    "au_bead",
    "F5d",
    1,
    "scripts/bead_lint.py: open beads carry all required fields and a DoD command",
    "Malformed beads are caught automatically.",
    "Lint description fields per docs/templates/BEAD_TEMPLATE.md; add to battery.",
    "uv run pytest tests/test_bead_lint.py -q && python3 scripts/bead_lint.py --open",
)

# ---------------------------------------------------------------- P6
L(
    "q_covbase",
    "F6a",
    1,
    "Measure per-package coverage baseline",
    "A recorded baseline exists for the ratchet.",
    "uv run pytest --cov per lib/service; write .coverage-baseline.json.",
    "python3 -c \"import json;d=json.load(open('.coverage-baseline.json'));assert d\"",
)
L(
    "q_covgate",
    "F6a",
    1,
    "Coverage ratchet gate in battery and CI",
    "Coverage cannot drop below baseline; new code targets 85% per package.",
    "scripts/check_coverage.py reads baseline; wire into verify_all.sh and ci.yml.",
    "python3 scripts/check_coverage.py",
    deps="q_covbase",
)
L(
    "q_imports",
    "F6a",
    1,
    "import-linter contracts: libs never import services; services never import each other",
    "Rule 3 modularity is enforced mechanically.",
    "pyproject [tool.importlinter]; layered contract among libs; add to battery.",
    "uv run lint-imports",
)
L(
    "q_loop",
    "F6a",
    1,
    "scaffold-service.testing: assert_loop_not_blocked helper in every service test",
    "Blocking calls in async paths are caught by tests.",
    "Helper measures event loop lag while handler runs; generator template includes it.",
    "uv run pytest libs/scaffold-service -k loop_lag -q",
    deps="s_factory",
    ctx="Would have caught ml-service blocking (engram #3585).",
)
L(
    "k_openapi",
    "F6b",
    1,
    "OpenAPI snapshot + breaking-change check for each service",
    "API contract drift fails tests.",
    "Committed openapi.json per service; helper flags removed paths/required-field additions.",
    "uv run pytest -k openapi_snapshot -q",
    deps="m_example m_ml ws_api",
)
L(
    "k_prop",
    "F6b",
    2,
    "Hypothesis property tests: state machine, pool config, event serialization",
    "Edge cases are explored automatically.",
    "Add hypothesis to dev group; 3 property suites.",
    "uv run pytest -k property -q",
    deps="r_machine r_events",
)
L(
    "ci_fast",
    "F6c",
    1,
    "make check fast tier completes under 120s",
    "Agents get quick feedback; heavy stages move to verify/nightly.",
    "Fast tier: ruff, mypy, unit pytest, tsc, eslint; time-boxed script.",
    "bash scripts/timed.sh 120 make check",
    deps="q_imports",
)
L(
    "ci_cache",
    "F6c",
    2,
    "CI: caching, concurrency cancel-in-progress, path filters",
    "Docs-only changes skip heavy jobs; reruns are fast.",
    "ci.yml: uv/pnpm cache, concurrency group, paths filters.",
    "actionlint .github/workflows/ci.yml && grep -q 'concurrency:' .github/workflows/ci.yml",
)
L(
    "ci_nightly",
    "F6c",
    2,
    "Nightly workflow: integration, clean-export, load smoke, storybook build",
    "Expensive proofs run on schedule.",
    ".github/workflows/nightly.yml with schedule and workflow_dispatch.",
    "actionlint .github/workflows/nightly.yml && grep -q 'schedule:' .github/workflows/nightly.yml",
    deps="fz_policy_placeholder",
)
L(
    "ci_secret",
    "F6c",
    2,
    "Secret scanning (gitleaks) in CI",
    "Committed secrets are blocked in CI; local hook (au_hooks) reuses the same config.",
    "gitleaks action pinned by SHA; local hook uses the same config.",
    "grep -q gitleaks .github/workflows/ci.yml",
    deps="au_hooks",
)
L(
    "ci_lic",
    "F6c",
    3,
    "License allowlist audit for Python and Node deps",
    "Dependency licenses are checked automatically.",
    "pip-licenses and license-checker with allowlist file.",
    "python3 scripts/check_licenses.py",
)

# ---------------------------------------------------------------- P7
L(
    "fz_policy",
    "F7a",
    2,
    "Freeze design-system catalog: move storybook-build to nightly tier",
    "Fast loop no longer pays for 209 catalog components.",
    "verify_all.sh: storybook-build only under --full; docs/design-system/FREEZE.md states policy per catalog ADR.",
    "uv run pytest tests/test_battery_tiers.py -q",
    deps="d_catalog ci_fast",
)
L(
    "fz_bundle",
    "F7a",
    2,
    "ui-app bundle size budget (size-limit) in CI",
    "Frontend weight is bounded.",
    "size-limit config with gzip budget; route code-splitting.",
    "pnpm --filter @scaffold/ui-app size",
)
L(
    "ts_gen",
    "F7b",
    1,
    "make gen-api: OpenAPI -> typed TS client for ui-app",
    "UI uses generated types, not hand-written fetch shapes.",
    "openapi-typescript from committed snapshots into frontend/ui-app/src/api/generated.",
    "make gen-api && pnpm --filter @scaffold/ui-app typecheck",
    deps="k_openapi",
)
L(
    "ts_drift",
    "F7b",
    2,
    "Generated client drift check in battery/CI",
    "Stale clients fail the gate.",
    "make gen-api-check = regenerate and git diff --exit-code.",
    "make gen-api-check",
    deps="ts_gen",
)
L(
    "ui_stream",
    "F7c",
    1,
    "ui-app: useRunStream hook (SSE with reconnect and Last-Event-ID)",
    "UI follows a run live and survives reconnects.",
    "Hook with backoff, event reducer; vitest with mocked EventSource.",
    "pnpm --filter @scaffold/ui-app test -- useRunStream",
    deps="ts_gen ws_api",
)
L(
    "ui_timeline",
    "F7c",
    2,
    "ui-app: RunTimeline component",
    "Steps, status, duration and tokens render clearly.",
    "Component using design-system primitives; vitest snapshot/behaviour.",
    "pnpm --filter @scaffold/ui-app test -- RunTimeline",
    deps="ts_gen",
)
L(
    "ui_approval",
    "F7c",
    2,
    "ui-app: ApprovalCard component",
    "Owner can approve or reject paused runs.",
    "Card with approve/reject calling generated client.",
    "pnpm --filter @scaffold/ui-app test -- ApprovalCard",
    deps="ts_gen",
)
L(
    "ui_output",
    "F7c",
    2,
    "ui-app: StreamingOutput component",
    "Token streaming renders smoothly.",
    "Append-only buffer, auto-scroll, copy button.",
    "pnpm --filter @scaffold/ui-app test -- StreamingOutput",
    deps="ui_stream",
)
L(
    "ui_page",
    "F7c",
    1,
    "ui-app: Runs page (start run, live timeline, history, error/empty/loading states)",
    "A user can run and watch a workflow from the browser.",
    "Route /runs composing hook and components; error boundaries.",
    "pnpm --filter @scaffold/ui-app test -- RunsPage && pnpm --filter @scaffold/ui-app build",
    deps="ui_stream ui_timeline ui_approval ui_output",
)
L(
    "e2e_pw",
    "F7d",
    2,
    "Playwright smoke through Traefik with LLM_MODE=fake",
    "Browser-level proof of run start -> streamed events -> completion.",
    "Playwright config; one smoke spec; compose env LLM_MODE=fake.",
    "pnpm --filter @scaffold/ui-app e2e",
    deps="ui_page ws_ref",
    imp="Needs live stack.",
)
L(
    "e2e_ci",
    "F7d",
    3,
    "Run e2e in nightly workflow",
    "e2e regressions surface automatically.",
    "Add job to nightly.yml with compose up --wait.",
    "grep -q e2e .github/workflows/nightly.yml && actionlint .github/workflows/nightly.yml",
    deps="e2e_pw ci_nightly",
)

# ---------------------------------------------------------------- P8 (blocked by H1 inputs)
H = "human-gate"
L(
    "dp_prod",
    "F8a",
    2,
    "docker-compose.prod.yml override",
    "Prod profile has no DB/queue host ports, restart policies, resource limits, no insecure dashboard.",
    "Override file with limits, remove published ports, traefik api.insecure=false.",
    "docker compose -f docker-compose.yml -f docker-compose.prod.yml config -q && ! docker compose -f docker-compose.yml -f docker-compose.prod.yml config | grep -E '5432:5432|4222:4222'",
    deps="d_deploy x_scale",
)
L(
    "dp_tls",
    "F8a",
    2,
    "Traefik ACME TLS and HTTP->HTTPS redirect via env DOMAIN/ACME_EMAIL",
    "Public endpoint is HTTPS.",
    "traefik prod static config with certresolver; persisted acme volume. H1 supplies DOMAIN.",
    "uv run pytest tests/test_prod_compose.py -k tls -q",
    deps="dp_prod",
    labels=H,
    imp="Real cert issuance needs H1 domain/DNS.",
)
L(
    "dp_harden",
    "F8a",
    2,
    "Container hardening: read_only, cap_drop ALL, no-new-privileges",
    "App containers run least-privilege.",
    "Prod override settings + tmpfs for writable dirs.",
    "uv run pytest tests/test_prod_compose.py -k harden -q",
    deps="dp_prod",
)
L(
    "dp_cors",
    "F8a",
    2,
    "Factory: CORS allowlist and security headers from env",
    "Browser access is restricted by config.",
    "CORS_ORIGINS env; HSTS/nosniff headers; tests.",
    "uv run pytest libs/scaffold-service -k cors -q",
    deps="s_factory d_deploy",
)
L(
    "au_lib",
    "F8b",
    2,
    "libs/scaffold-auth: API-key bearer auth (hashed, constant-time)",
    "Single-user auth exists as one reusable dependency.",
    "Key hash in env/OpenBao; FastAPI dependency; rotate doc.",
    "uv run pytest libs/scaffold-auth -q",
    deps="d_deploy s_skel",
)
L(
    "au_wire",
    "F8b",
    2,
    "Protect workflow-service /runs with scaffold-auth (factory auth option)",
    "Unauthenticated requests are rejected in prod profile.",
    "create_service_app(auth=...) ; health/metrics exempt.",
    "uv run pytest services/workflow-service -k auth_required -q",
    deps="au_lib ws_api",
)
L(
    "au_rate",
    "F8b",
    3,
    "Traefik rate-limit middleware in prod profile",
    "Abuse and cost spikes are bounded.",
    "rateLimit middleware labels in prod; caps documented against budget guard.",
    "uv run pytest tests/test_prod_compose.py -k ratelimit -q",
    deps="dp_tls w_budget",
)
L(
    "ops_backup",
    "F8c",
    2,
    "scripts/backup.sh and restore drill",
    "Data can be backed up and restored with proof.",
    "pg_dump + NATS stream/volume snapshot; drill restores into temp DB and compares row counts.",
    "bash scripts/backup_drill.sh",
    deps="ws_db",
    imp="Needs live stack.",
)
L(
    "ops_deploy",
    "F8c",
    2,
    "scripts/deploy.sh and make deploy HOST=",
    "One command deploys the prod profile to a single host.",
    "ssh + compose pull/up --wait; --dry-run prints plan. Real run is HUMAN GATE H1 (host, SSH access).",
    "bash scripts/deploy.sh --dry-run",
    deps="dp_tls dp_harden",
    labels=H,
    imp="Human gate H1.",
)
L(
    "ops_rollback",
    "F8c",
    3,
    "make rollback: redeploy previous image tags",
    "A bad release is reversible in one command.",
    "Release tags recorded in deploy log; --rollback --dry-run.",
    "bash scripts/deploy.sh --rollback --dry-run",
    deps="ops_deploy",
)

# ---------------------------------------------------------------- P9
L(
    "dd_audit",
    "F9a",
    2,
    "docs/DOCS_AUDIT.md: classify every doc keep/merge/delete",
    "Docs diet is evidence-based.",
    "Table of all docs/** and root md with rationale; RFC/wiki/general templates, CITATION, AUTHORS, CoC are candidates.",
    "uv run pytest tests/test_docs_audit.py -q",
    preds="op_dod",
)
L(
    "dd_exec",
    "F9a",
    2,
    "Execute docs diet; update NAMED_DOCS, llms.txt and links",
    "Only docs that earn their keep remain and links resolve.",
    "Apply audit; update scripts/verify_docs.py and llms.txt.",
    "python3 scripts/verify_docs.py",
    deps="dd_audit d_catalog",
)
L(
    "gd_api",
    "F9b",
    2,
    "scripts/gen_api_docs.py: docs/API.md from OpenAPI snapshots",
    "API docs never drift.",
    "Generate and --check in battery.",
    "python3 scripts/gen_api_docs.py --check",
    deps="k_openapi",
)
L(
    "gd_make",
    "F9b",
    2,
    "verify_docs: every `make X` mentioned in docs exists",
    "Docs cannot reference dead commands.",
    "Scan docs/AGENTS.md/README for make targets vs Makefile.",
    "uv run pytest tests/test_docs_make_targets.py -q",
)
L(
    "gd_readme",
    "F9b",
    2,
    "README quickstart: idea to product in <=5 commands plus architecture diagram",
    "A new session or reader gets running fast.",
    "Mermaid diagram of traefik/services/queue/db/llm; quickstart.",
    "grep -q mermaid README.md && python3 scripts/verify_docs.py",
    deps="i_runbook",
)
L(
    "ad_arch",
    "F9c",
    2,
    "docs/architecture/AGENTIC_ARCHITECTURE.md",
    "Runs/steps/events, idempotency, budgets, streaming flow are documented.",
    "Diagram + invariants referencing ADRs.",
    "test -s docs/architecture/AGENTIC_ARCHITECTURE.md && python3 scripts/verify_docs.py",
    deps="ws_ref d_engine",
)
L(
    "ad_rules",
    "F9c",
    2,
    "Amend ARCHITECTURE.md: rules 11-16 and in-scope list",
    "New rules: idempotent steps, correlation id, run budgets, no cross-service imports, stateless services, auth/deploy in scope.",
    "Edit docs/architecture/ARCHITECTURE.md citing ADRs.",
    "grep -q '^11\\.' docs/architecture/ARCHITECTURE.md && python3 scripts/verify_docs.py",
    deps="d_deploy q_imports",
)
L(
    "ad_road",
    "F9c",
    3,
    "Sync ROADMAP, CHANGELOG, REPO_STRUCTURE, TECH_STACK",
    "Docs match shipped reality.",
    "Update lists; mark roadmap items done.",
    "python3 scripts/verify_docs.py",
    deps="ad_rules",
)

# ---------------------------------------------------------------- P10
L(
    "df_spec",
    "F10a",
    1,
    "Dogfood: write docs/specs/link-summarizer.md via the intake skill",
    "A real idea becomes a clarified spec with no human-written spec content.",
    "One-line idea: 'paste URLs, get summaries with approval'. Intake skill produces spec with acceptance scenarios.",
    "python3 scripts/verify_docs.py && test -s docs/specs/link-summarizer.md",
    deps="i_skill r_skill r_plan",
)
L(
    "df_build",
    "F10a",
    1,
    "Dogfood: build link-summarizer with generator + workflow + UI route",
    "Agent-only implementation passes its tests.",
    "make new-service name=link-summarizer; workflow reuses research-and-summarize; ui route.",
    "uv run pytest services/link-summarizer -q",
    deps="df_spec ws_ref g_verify ui_page",
)
L(
    "df_accept",
    "F10a",
    1,
    "Dogfood: make accept SPEC=link-summarizer passes on live stack",
    "Acceptance scenarios pass end to end including browser path.",
    "Run acceptance suite and e2e with fake LLM.",
    "make accept SPEC=link-summarizer",
    deps="df_build e2e_pw i_accept",
    imp="Needs live stack.",
)
L(
    "df_signoff",
    "F10a",
    2,
    "Owner demo sign-off (human gate H4)",
    "Owner confirms the idea->product loop met expectations.",
    "Agent presents spec, evidence table and demo steps; owner replies accept/changes. Unattended: stays open, not a pause.",
    "bd show scaffold-ogp.11.1.4 --json | grep -q 'Decision: accepted'",
    deps="df_accept",
    typ=D,
    labels="decision,human-gate",
    imp="Human gate H4 (class X).",
)
L(
    "fv_battery",
    "F10b",
    1,
    "Run full battery on live stack, quote artifact",
    "All gates green on final tree.",
    "make verify-full; record artifact path.",
    "make verify-full",
    deps="df_accept ci_fast q_covgate q_imports ts_drift gd_api au_bead",
)
L(
    "fv_perf",
    "F10b",
    1,
    "Final perf evidence: load + scale-out results archived",
    "Budgets pass at 2 replicas.",
    "make load-test and p_scale evidence copied to docs/PERFORMANCE.md.",
    "grep -q 'replicas' docs/PERFORMANCE.md",
    deps="p_base fv_battery",
)
L(
    "fv_advisor",
    "F10b",
    1,
    "Advisor review of completion with artifact paths (A3)",
    "Independent review sees artifacts, not prose.",
    "ask_advisor with plan path, ledger, battery artifact path and quoted outputs; record advice id in epic notes.",
    "bd show scaffold-ogp --json | grep -q 'Advisor review:'",
    deps="fv_perf",
)
L(
    "fv_report",
    "F10b",
    1,
    "Final report, CHANGELOG, engram saves; zero open beads except deferred carriers",
    "Program is closed with evidence.",
    "Write FINAL_REPORT addendum; mem_save decisions; bd list shows only DEFERRED carriers.",
    'bd list --status open,in_progress,blocked --json | python3 -c \'import sys,json;d=json.load(sys.stdin);assert not [i for i in d if i["type"]!="epic"]\'',
    deps="fv_advisor dd_exec ad_road",
)

# fix forward reference: ci_nightly depends on fz_policy which is defined later -> move dependency to preds text
for lf in LEAVES:
    if lf["key"] == "ci_nightly":
        lf["deps"] = []
        lf["ctx"] = (
            "Nightly tier receives storybook-build moved by fz_policy; this bead creates the workflow."
        )


# ---------------------------------------------------------------- validation
def validate() -> dict:
    keys = {e["key"] for e in EPICS}
    seen = set()
    errors = []
    advisories: list[str] = []
    for e in EPICS:
        if e["parent"] and e["parent"] not in seen:
            errors.append(f"epic {e['key']}: parent {e['parent']} not yet defined")
        seen.add(e["key"])
    lk = set()
    for lf in LEAVES:
        if lf["key"] in lk or lf["key"] in keys:
            errors.append(f"duplicate key {lf['key']}")
        if lf["feat"] not in keys:
            errors.append(f"leaf {lf['key']}: unknown feature {lf['feat']}")
        for r in lf["deps"] + lf["preds"]:
            if r not in lk:
                errors.append(f"leaf {lf['key']}: reference {r} not defined earlier")
        for fld in ("title", "what", "how", "dod"):
            if not lf[fld].strip():
                errors.append(f"leaf {lf['key']}: empty {fld}")
        if " and " in lf["title"].lower():
            advisories.append(lf["key"])  # reviewed: one verifier / one landing unit each
        lk.add(lf["key"])
    feats_used = {lf["feat"] for lf in LEAVES}
    for k in FE:
        if k not in feats_used:
            errors.append(f"feature {k} has no leaves")
    hard = sum(len(lf["deps"]) for lf in LEAVES)
    return dict(
        errors=errors, epics=len(EPICS), leaves=len(LEAVES), hard_edges=hard, features=len(FE)
    )


def body(item: dict, kind: str, ids: dict, parent_key: str) -> str:
    def idl(keys):
        return ", ".join(ids.get(k, k) for k in keys) or "none"

    pri = f"P{item['pri']}"
    if kind == "epic":
        return (
            f"Objective: {item['what']}\n"
            f"Description: Container bead for the agentic-scaffold program; closes when all children are closed.\n"
            f"Definition of Done: bd list --parent {{ID}} --status open,in_progress,blocked --json | python3 -c 'import sys,json;assert not json.load(sys.stdin)'\n"
            f"Context: {BASE_CTX}\n"
            f"Priority: {pri}\n"
            f"Dependencies (hard, bd edges): none (children carry edges); containment parent: {ids.get(parent_key, 'none')}\n"
            f"Predecessors (soft order): none\n"
            f"Impediments: none known\n"
            f"Status: open\n"
            f"Activity Log:\n- {DATE}: created from {PLAN}.\n"
            f'Decisions: none yet — append with `bd update <id> --append-notes "Decision: ..."`.\n'
        )
    return (
        f"Objective: {item['what']}\n"
        f"Description: {item['how']}\n"
        f"Definition of Done: {item['dod']}\n"
        f"Context: {BASE_CTX} {item['ctx']}\n"
        f"Priority: {pri}\n"
        f"Dependencies (hard, bd edges): {idl(item['deps'])}; containment parent: {ids.get(parent_key, 'none')}\n"
        f"Predecessors (soft order): {idl(item['preds'])}\n"
        f"Impediments: {item['imp']}\n"
        f"Status: open\n"
        f"Activity Log:\n- {DATE}: created from {PLAN}.\n"
        f'Decisions: none yet — append with `bd update <id> --append-notes "Decision: ..."`.\n'
    )


def bd_create(title, typ, pri, parent, labels, desc, acceptance) -> str:
    cmd = [
        "bd",
        "create",
        title,
        "-t",
        typ,
        "-p",
        str(pri),
        "-d",
        desc,
        "--acceptance",
        acceptance,
        "--silent",
    ]
    if parent:
        cmd += ["--parent", parent]
    if labels:
        cmd += ["-l", labels]
    out = subprocess.run(cmd, capture_output=True, text=True)
    if out.returncode != 0:
        raise RuntimeError(
            f"bd create failed for {title!r}: {out.stderr.strip() or out.stdout.strip()}"
        )
    return out.stdout.strip().splitlines()[-1].strip()


def create() -> None:
    ids: dict[str, str] = {}
    meta: dict[str, dict] = {}

    def dump(*_a):
        IDS_JSON.write_text(json.dumps({"ids": ids, "meta": meta}, indent=2))

    def _hook(*exc_info):
        dump()
        sys.__excepthook__(*exc_info)

    sys.excepthook = _hook
    for e in EPICS:
        labels = ",".join(x for x in (PROGRAM, e["labels"]) if x)
        d = body(e, "epic", ids, e["parent"] or "")
        # Epic DoD needs its own id; create first with placeholder then patch below.
        bid = bd_create(
            e["title"],
            "epic",
            e["pri"],
            ids.get(e["parent"]) if e["parent"] else None,
            labels,
            d,
            "all children closed",
        )
        ids[e["key"]] = bid
        meta[e["key"]] = dict(
            type="epic", pri=e["pri"], title=e["title"], parent=e["parent"], deps=[]
        )
        subprocess.run(
            ["bd", "update", bid, "--description", d.replace("{ID}", bid)], capture_output=True
        )
        print(e["key"], bid, flush=True)
    for lf in LEAVES:
        labels = ",".join(x for x in (PROGRAM, lf["labels"]) if x)
        d = body(lf, "leaf", ids, lf["feat"])
        bid = bd_create(lf["title"], lf["typ"], lf["pri"], ids[lf["feat"]], labels, d, lf["dod"])
        ids[lf["key"]] = bid
        meta[lf["key"]] = dict(
            type=lf["typ"], pri=lf["pri"], title=lf["title"], parent=lf["feat"], deps=lf["deps"]
        )
        for dep in lf["deps"]:
            r = subprocess.run(["bd", "dep", "add", bid, ids[dep]], capture_output=True, text=True)
            if r.returncode != 0:
                raise RuntimeError(f"dep add {bid} <- {ids[dep]} failed: {r.stderr.strip()}")
        print(lf["key"], bid, flush=True)
    dump()


if __name__ == "__main__":
    v = validate()
    print(json.dumps({k: v[k] for k in ("epics", "leaves", "features", "hard_edges")}))
    if v["errors"]:
        print("\n".join(v["errors"]))
        sys.exit(1)
    if "--create" in sys.argv:
        create()
