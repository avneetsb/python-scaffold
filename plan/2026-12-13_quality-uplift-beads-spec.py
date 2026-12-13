#!/usr/bin/env python3
"""Beads spec + reconciler for plan/2026-12-13_quality-uplift.md (v2: service-less scaffold).

Usage:
  python3 plan/2026-12-13_quality-uplift-beads-spec.py --check      # validate the spec (no bd writes)
  python3 plan/2026-12-13_quality-uplift-beads-spec.py --reconcile  # create/update/close beads to match
  python3 plan/2026-12-13_quality-uplift-beads-spec.py --ledger     # rewrite the ledger from the ids JSON

Tree: ROOT epic -> phase epics -> leaf beads (depth 3).
--reconcile is idempotent and resumable: the ids JSON is written after every bd write. Keys already in
the ids JSON are updated in place (title, body, acceptance, priority, parent, hard edges); new keys
are created; keys in SUPERSEDED are closed with their reason; keys in DEFERRED are set to deferred.
Hard edges are tracked in meta[key]["edges_added"], so edges this script added and no longer wants
are removed. Mechanics derived from plan/2026-12-12_agentic-scaffold-beads-spec.py.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

PLAN = "plan/2026-12-13_quality-uplift.md"
IDS_JSON = Path(__file__).with_name("2026-12-13_quality-uplift-ids.json")
LEDGER = Path(__file__).with_name("2026-12-13_quality-uplift-beads-ledger.md")
DATE = "2026-12-13"
PROGRAM = "quality-uplift"
BASE_CTX = f"Plan: {PLAN} (evidence tables E1-E13 and S1-S9)."
SAMPLE_RE = "example-service|example_service|ml-service|ml_service|workflow-service|workflow_service|link-summarizer|link_summarizer"

EPICS: list[dict] = []
LEAVES: list[dict] = []
SUPERSEDED: dict[str, str] = {}
DEFERRED: dict[str, str] = {}


def E(key, parent, pri, title, what, label=""):
    EPICS.append(dict(key=key, parent=parent, pri=pri, title=title, what=what, label=label))


def L(
    key, phase, pri, title, what, how, dod, deps="", preds="", ctx="", imp="none known", typ="task"
):
    LEAVES.append(
        dict(
            key=key,
            feat=phase,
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
        )
    )


STACK_IMP = "Needs a running Docker stack (human gate H-stack): if the stack is not up, leave OPEN with trigger 'make up'."

# ---------------------------------------------------------------- epics
E(
    "ROOT",
    None,
    1,
    "Quality uplift: a service-less scaffold that generates robust, performant, non-repetitive services",
    "The scaffold ships no services; agents generate services that inherit fast, bounded, observable, tested, non-duplicated patterns from libs and the generator, enforced by gates.",
)
PH = {
    "P0": ("Decisions and measurement spikes", 1),
    "P1": ("Shared service foundation and error contract", 1),
    "P2": ("Performance and scalability", 1),
    "P3": ("Logging robustness", 2),
    "P4": ("Observability and monitoring", 2),
    "P5": ("Memory overhead", 2),
    "P6": ("Testability and agentic guardrails", 1),
    "P7": ("Documentation and close-out", 2),
    "P8": ("Harvest the sample services into libs, then remove them", 1),
    "P9": ("Generator features and redundancy guardrails", 1),
    "P10": ("Agent-ready documentation and request routing", 1),
}
for k, (t, p) in PH.items():
    E(
        k,
        "ROOT",
        p,
        f"{k}: {t}",
        f"Phase {k} of {PLAN}: {t}; its observable artifact is listed in plan section 3.",
        label=f"phase-{k[1:]}",
    )
FE = set(PH)

# ---------------------------------------------------------------- P0 decisions and spikes
L(
    "d_samples",
    "P0",
    1,
    "Record the no-shipped-services ADR",
    "An ADR states that the scaffold ships no services: the agent runtime host moves into libs/scaffold-agent behind an 'agent' generator feature, ml-service and the MLflow container are removed with a re-add trigger, and ui-app stays as a shell hosting the design-system showcase.",
    'Run `make adr TITLE="Ship no services: harvest reusable code into libs and the generator"`; record the three choices with their options (System One 2026-12-13: harvest 0.90, remove MLflow 0.97, ui-app shell 0.94), the owner instruction, and the triggers (MLflow returns via a generator feature when a real ML service is needed). Mark ADR-0008\'s host service as moved, not reversed.',
    "grep -q 'Ship no services: harvest reusable code into libs and the generator' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    ctx="S1-S3. Owner instruction 2026-12-13: no service ships; the scaffold facilitates creating services quickly with best practices.",
    imp="Owner may override any of the three defaults at plan review; update this ADR before P8 starts.",
    typ="decision",
)
L(
    "d_api",
    "P0",
    1,
    "Record the API conventions ADR",
    "An ADR fixes the API contract for every generated service: RFC 9457 problem details for errors, opaque keyset cursor pagination with a bounded limit for lists, and an Idempotency-Key header for retried POSTs.",
    'Run `make adr TITLE="API conventions: problem details, cursor pagination, idempotency keys"`, then fill Context (E1, E3, E12), Options (keep ad hoc / RFC 9457; offset / keyset; none / Idempotency-Key in Redis), Decision and Consequences. Name the limit bounds (default 50, max 200) and the cursor encoding (base64url JSON, validated).',
    "grep -q 'API conventions: problem details, cursor pagination, idempotency keys' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    ctx="E1, E3, E12. RFC 9457: https://www.rfc-editor.org/info/rfc9457/ (obsoletes RFC 7807, media type application/problem+json).",
    typ="decision",
)
L(
    "s_alert",
    "P0",
    1,
    "Decide the alert delivery path within the existing stack",
    "An ADR decides how Prometheus alerts reach a person, preferring a path with no new infrastructure component, and names one home for rule evaluation.",
    'Compare (A) Grafana provisioned alerting under infra/grafana/provisioning/alerting with rules evaluated against the Prometheus datasource, (B) Alertmanager as a new compose service (breaks plan rule 1; owner decision), (C) status quo. Record with `make adr TITLE="Alert delivery path"`; state which rules move and which contact point type is used.',
    "grep -q 'Alert delivery path' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    ctx="E6: prometheus.yml has rule_files but no alerting block; rules.yml alerts notify nobody.",
    imp="If option B is recommended it is an owner decision (human gate H-alert): record the recommendation and stop at the ADR.",
    typ="spike",
)
L(
    "s_mw",
    "P0",
    2,
    "Benchmark BaseHTTPMiddleware against pure ASGI middleware",
    "A measured note states the per-request cost of MetricsMiddleware and the security-headers middleware versus a pure ASGI equivalent, with a verdict.",
    "Write tests/perf/bench_middleware.py driving create_service_app through httpx.ASGITransport for 5000 requests: current app versus a prototype with both middlewares as pure ASGI. Record mean and p95 per request and the verdict in docs/perf/middleware-bench.md.",
    "test -s docs/perf/middleware-bench.md && grep -q '^Verdict:' docs/perf/middleware-bench.md",
    ctx="E8: scaffold_service/metrics.py MetricsMiddleware(BaseHTTPMiddleware); app.py @app.middleware('http') security_headers; correlation.py is already pure ASGI.",
    typ="spike",
)
L(
    "s_mem",
    "P0",
    1,
    "Measure the per-container memory baseline",
    "docs/perf/memory-baseline.md records idle and under-load RSS for every infra container and for the template canary service, proposed limits, and an allocator verdict.",
    "After the samples and MLflow are removed: make up plus the canary compose smoke; record `docker stats --no-stream` idle; run the canary load profile and sample docker stats every 5 s; record the peak per container. Propose limit = ceil(peak x 1.5) rounded to 32 MiB. Repeat the canary with MALLOC_ARENA_MAX=2 and record whether RSS falls; write 'Proposed limits' and 'Allocator verdict:' sections.",
    "test -s docs/perf/memory-baseline.md && grep -q 'Proposed limits' docs/perf/memory-baseline.md && grep -q 'Allocator verdict:' docs/perf/memory-baseline.md",
    deps="r_compose",
    preds="g_canary_compose",
    ctx="E9: no mem_limit or deploy.resources in any compose file. Measuring after removal reflects what the scaffold actually ships.",
    imp=STACK_IMP,
    typ="spike",
)
L(
    "s_strict",
    "P0",
    3,
    "Count mypy strict errors per lib",
    "docs/quality/mypy-strict-baseline.md lists the mypy --strict error count per lib, so the strict-mode bead can be sized.",
    "Run `uv run mypy --strict libs/<lib>/src` for each lib after the P8 harvest; record count and the top 3 error codes per lib.",
    "test -s docs/quality/mypy-strict-baseline.md && grep -q 'scaffold-core' docs/quality/mypy-strict-baseline.md",
    preds="r_py",
    ctx="E11: pyproject.toml [tool.mypy] has no strict setting.",
    typ="spike",
)

# ---------------------------------------------------------------- P1 shared foundation and error contract
L(
    "f_errstatus",
    "P1",
    1,
    "Give each ScaffoldError subclass an HTTP status",
    "Every ScaffoldError subclass carries an http_status class attribute (ServiceUnavailableError 503, others 500), so handlers stop mapping everything to 500.",
    "Add `http_status: ClassVar[int]` to libs/scaffold-core/src/scaffold_core/errors.py; set 503 on ServiceUnavailableError. Add libs/scaffold-core/tests/test_errors_status.py covering each subclass.",
    "uv run pytest libs/scaffold-core/tests/test_errors_status.py -q",
    deps="d_api",
    ctx="E3: scaffold_core/errors.py; app.py scaffold_error_handler returns 500 for every ScaffoldError.",
)
L(
    "f_problem",
    "P1",
    1,
    "Add a problem-details response builder to scaffold-service",
    "scaffold_service.problems builds RFC 9457 responses (type, title, status, detail, instance) with the correlation id as an extension member and media type application/problem+json.",
    "Create libs/scaffold-service/src/scaffold_service/problems.py with problem_response(...) and a Pydantic Problem model for OpenAPI; read the id via scaffold_core.correlation.current_correlation_id(). Add tests/test_problems.py.",
    "uv run pytest libs/scaffold-service/tests/test_problems.py -q",
    deps="d_api",
    ctx="E3. RFC 9457 https://www.rfc-editor.org/info/rfc9457/.",
)
L(
    "f_handlers",
    "P1",
    1,
    "Render every create_service_app error as problem details",
    "create_service_app returns application/problem+json for ScaffoldError (using http_status), HTTPException, RequestValidationError (422 with an errors member) and unhandled exceptions.",
    "Replace the two JSONResponse handlers in libs/scaffold-service/src/scaffold_service/app.py with problems.problem_response; add handlers for HTTPException and RequestValidationError. Add tests/test_app_errors.py asserting status, media type and correlation id for each path.",
    "uv run pytest libs/scaffold-service/tests/test_app_errors.py -q",
    deps="f_errstatus f_problem",
    ctx="E3: app.py exception handlers.",
)
L(
    "f_422_schema",
    "P1",
    1,
    "Replace the default 422 response schema with problem details",
    "Every route's OpenAPI 422 response references the Problem schema with application/problem+json instead of FastAPI's HTTPValidationError, matching the runtime handler.",
    "In create_service_app override the generated OpenAPI (app.openapi) or set responses defaults so 422 and 5xx point at the Problem model under application/problem+json; add tests/test_openapi_problem_schema.py asserting no operation references HTTPValidationError.",
    "uv run pytest libs/scaffold-service/tests/test_openapi_problem_schema.py -q",
    deps="f_handlers",
    ctx="Advisor review 2026-12-13: FastAPI advertises HTTPValidationError on every route, which the conventions gate would reject.",
)
L(
    "f_ready",
    "P1",
    1,
    "Run readiness checks concurrently with a per-check timeout",
    "/health/ready runs all checks with asyncio.gather, each bounded by READINESS_CHECK_TIMEOUT_S (default 2.0), and reports 'timeout' for a hung check.",
    "Edit the ready() handler in libs/scaffold-service/src/scaffold_service/app.py; read the timeout through scaffold_service.settings.env_float. Add tests/test_readiness_timeout.py: a check that never returns yields 503 with 'timeout' in under 3 s, two 1 s checks finish in under 1.5 s.",
    "uv run pytest libs/scaffold-service/tests/test_readiness_timeout.py -q",
    ctx="E4: app.py ready() awaits checks sequentially with no timeout.",
)
L(
    "f_drain",
    "P1",
    1,
    "Report not-ready while a service drains on shutdown",
    "Once shutdown begins, /health/ready returns 503 with status 'draining' so Traefik stops routing to the replica while in-flight requests finish.",
    "Add a draining flag to create_service_app, set by a begin_drain() hook; wire it to the earliest shutdown signal uvicorn exposes (confirm uvicorn's SIGTERM order first and record it as a Decision). Add tests/test_drain.py: after begin_drain() readiness is 503 'draining' and liveness stays 200.",
    "uv run pytest libs/scaffold-service/tests/test_drain.py -q",
    ctx="E13 outage window; app.py ready() has no draining state; scaffold_queue consumer.stop() already waits for in-flight handlers.",
    imp="If uvicorn runs lifespan shutdown only after it stops accepting connections, the flag must be set from a signal handler instead; record which in the Decisions field.",
)
L(
    "f_page",
    "P1",
    1,
    "Add a cursor pagination helper to scaffold-service",
    "scaffold_service.pagination provides Page[T] (items, next_cursor), an opaque validated cursor codec and a bounded limit dependency, so every list endpoint pages the same way.",
    "Create pagination.py: Page generic model; encode_cursor/decode_cursor (base64url JSON, schema-validated; tampered input raises a 400 problem); limit_param dependency (default 50, ge 1, le 200 per the ADR). Add tests/test_pagination.py including a round trip and a tampered cursor.",
    "uv run pytest libs/scaffold-service/tests/test_pagination.py -q",
    deps="d_api f_problem",
    ctx="E1, E12.",
)
L(
    "f_cache_nx",
    "P1",
    2,
    "Add set_json_if_absent to scaffold-cache",
    "Cache.set_json_if_absent stores a JSON value with a TTL only when the key is absent (Redis SET NX EX) and returns whether it stored.",
    "Add the method to libs/scaffold-cache/src/scaffold_cache/cache.py; test with the existing fake client pattern in libs/scaffold-cache/tests in a new test_set_if_absent.py.",
    "uv run pytest libs/scaffold-cache/tests/test_set_if_absent.py -q",
    ctx="E10: cache.py exposes get_json/set_json only.",
)
L(
    "f_idem",
    "P1",
    2,
    "Add an Idempotency-Key dependency to scaffold-service",
    "A POST carrying Idempotency-Key replays the stored response for the same key and body within the TTL, and returns a 422 problem when the same key arrives with a different body.",
    "Create libs/scaffold-service/src/scaffold_service/idempotency.py using Cache.set_json_if_absent to reserve the key and Cache.set_json to store status plus body; key the record by (route, key) and a SHA-256 of the body. Add tests/test_idempotency.py with the shared FakeCache from the test kit.",
    "uv run pytest libs/scaffold-service/tests/test_idempotency.py -q",
    deps="d_api f_cache_nx f_problem",
    preds="f_testkit",
    imp="scaffold-service gains a dependency on scaffold-cache: update its pyproject and confirm the import-linter contracts still pass (make check).",
)
L(
    "f_settings",
    "P1",
    1,
    "Replace the triple-declared settings pattern with one declaration per field",
    "A service declares each setting once (name, type, default, env key) and scaffold_service.settings derives parsing and validation from it, replacing the Settings + _Env + _SPEC + load_settings boilerplate.",
    "Add an env_settings dataclass decorator (or EnvField metadata on a frozen slots dataclass) to libs/scaffold-service/src/scaffold_service/settings.py that reads, parses and validates every field, naming the offending variable on error. Add tests/test_env_settings.py. Keep the existing env_* helpers for compatibility.",
    "uv run pytest libs/scaffold-service/tests/test_env_settings.py -q",
    ctx="S5: templates/service/src/__pkg__/config.py.tmpl and all four services' config.py declare every field three times (Settings, _Env, _SPEC).",
)
L(
    "f_resources",
    "P1",
    1,
    "Harvest the service resource container into scaffold-service",
    "scaffold_service.resources builds the optional database engine, cache and event producer from settings, owns their startup and shutdown, and registers their readiness checks, so a service never hand-wires them.",
    "Generalise services/example-service/src/example_service/deps.py (AppState, build_state, _connect_producer, get_db, get_state) into libs/scaffold-service/src/scaffold_service/resources.py with get_db/get_cache/get_producer dependencies and a create_service_app(resources=...) hook. Add tests/test_resources.py using the test kit fakes.",
    "uv run pytest libs/scaffold-service/tests/test_resources.py -q",
    deps="d_samples",
    preds="f_settings f_testkit",
    ctx="S6: example-service deps.py AppState is the only DB/cache/queue wiring in the repo; the template emits none, so agents copy it by hand.",
    imp="scaffold-service gains optional dependencies on scaffold-db, scaffold-cache and scaffold-queue; confirm the import-linter layers (make check).",
)
L(
    "f_worker",
    "P1",
    2,
    "Harvest the queue worker entrypoint into scaffold-queue",
    "scaffold_queue.worker runs a consumer process with signal handling, graceful stop, readiness and logging, so a generated worker is one handler function plus one call.",
    "Generalise services/example-service/src/example_service/worker.py and consumer.py (run, main, run_consumer) into libs/scaffold-queue/src/scaffold_queue/worker.py, keeping the JetStream consumer configuration the samples use (durable name, ack policy, max deliver, DLQ subject) as parameters with the current values as defaults; add tests/test_worker.py with a fake JetStream context.",
    "uv run pytest libs/scaffold-queue/tests/test_worker.py -q",
    deps="d_samples f_resources",
)
L(
    "f_testkit",
    "P1",
    1,
    "Add a shared pytest kit for generated services",
    "scaffold_service.testing exports reusable fakes and fixtures (FakeCache, FakeProducer, an app client factory, a resources override), registered as a pytest plugin, so generated services never re-write fakes.",
    "Move FakeCache and the app_state/client fixture shapes from services/example-service/tests/conftest.py into libs/scaffold-service/src/scaffold_service/testing.py (it already holds assert_loop_not_blocked); expose a pytest11 entry point; add tests/test_testkit.py.",
    "uv run pytest libs/scaffold-service/tests/test_testkit.py -q",
    deps="d_samples",
    ctx="S7: example-service and ml-service conftests each define their own fakes (66 and 53 lines).",
)
L(
    "ui_err",
    "P1",
    2,
    "Surface problem details in ui-app request errors",
    "ui-app request() parses application/problem+json and raises an error carrying title, detail, status and correlation id, so screens show the cause and a support id.",
    "Edit frontend/ui-app/src/api/client.ts request(): when the content type is problem+json, parse it into a typed ApiProblemError; keep the text fallback. Add a vitest case in frontend/ui-app/src/api.",
    "grep -q 'problem+json' frontend/ui-app/src/api/client.ts && pnpm --filter @scaffold/ui-app test",
    deps="f_handlers r_ui",
    ctx="client.ts request() currently throws Error(`${status} ${statusText}: ${text}`).",
)

# ---------------------------------------------------------------- P8 harvest then remove the samples
L(
    "h_agent_store",
    "P8",
    1,
    "Move the SQL run store into scaffold-agent",
    "scaffold_agent.store_sql provides SqlRunStore (runs, events, claims tables) implementing the RunStore protocol, with an Alembic migration template the generator copies.",
    "Move services/workflow-service/src/workflow_service/store_sql.py and its tests into libs/scaffold-agent (store_sql.py, tests/test_store_sql.py); keep table names; move migrations/versions/0001_runs_steps_events.py and 0002_run_input.py to templates/service/features/agent/migrations rendered into the service's own SERVICE_SCHEMA.",
    "uv run pytest libs/scaffold-agent/tests/test_store_sql.py -q",
    deps="d_samples",
    ctx="S2: workflow-service store_sql.py (190 lines) implements scaffold_agent.store.RunStore.",
)
L(
    "h_agent_router",
    "P8",
    1,
    "Move the runs API router factory into scaffold-agent",
    "scaffold_agent.http.build_runs_router (create, list, get, cancel, approve, SSE events) and derive_status live in the lib, so an agent service mounts one router.",
    "Move services/workflow-service/src/workflow_service/api_runs.py into libs/scaffold-agent/src/scaffold_agent/http.py with its tests; it depends on scaffold-service for problems and pagination.",
    "uv run pytest libs/scaffold-agent/tests/test_http_runs.py -q",
    deps="d_samples h_agent_store",
    imp="scaffold-agent gains a dependency on scaffold-service and FastAPI; confirm the import-linter layers (make check).",
)
L(
    "h_agent_bus",
    "P8",
    2,
    "Move the NATS core bus into scaffold-agent",
    "scaffold_agent.nats_bus.NatsCoreBus implements the CoreBus protocol from scaffold_agent.fanout in the lib.",
    "Move services/workflow-service/src/workflow_service/nats_bus.py and its tests into libs/scaffold-agent.",
    "uv run pytest libs/scaffold-agent/tests/test_nats_bus.py -q",
    deps="d_samples",
)
L(
    "h_agent_worker",
    "P8",
    1,
    "Move the workflow step worker into scaffold-agent",
    "scaffold_agent.worker provides build_handler, build_consumer and serve for durable step dispatch, built on scaffold_queue.worker.",
    "Move services/workflow-service/src/workflow_service/worker.py (minus its demo registry) into libs/scaffold-agent/src/scaffold_agent/worker.py with tests; the registry becomes a parameter.",
    "uv run pytest libs/scaffold-agent/tests/test_worker.py -q",
    deps="d_samples h_agent_store f_worker",
)
L(
    "h_agent_metrics",
    "P8",
    2,
    "Move the agent metrics into scaffold-agent",
    "scaffold_agent.metrics exports the LLM token, LLM latency, step duration, run outcome and DLQ depth metrics with unchanged names, so the DeadLetterDepthHigh rule and the workflow dashboard keep working.",
    "Move services/workflow-service/src/workflow_service/agent_metrics.py and its tests into libs/scaffold-agent.",
    "uv run pytest libs/scaffold-agent/tests/test_agent_metrics.py -q",
    deps="d_samples",
    ctx="infra/prometheus/rules.yml DeadLetterDepthHigh uses agent_dlq_depth; infra/grafana/provisioning/dashboards/workflow.json.",
)
L(
    "h_fake_mode",
    "P8",
    2,
    "Move the deterministic fake mode into scaffold-agent",
    "scaffold_agent.testing provides FakeLLM, FakeFetcher and an offline resolver, so generated agent services run deterministically under LLM_MODE=fake.",
    "Move services/workflow-service/src/workflow_service/fake_mode.py (minus the demo registry) into libs/scaffold-agent/src/scaffold_agent/testing.py with tests.",
    "uv run pytest libs/scaffold-agent/tests/test_fake_mode.py -q",
    deps="d_samples",
)
L(
    "r_py",
    "P8",
    1,
    "Delete the sample service packages from the uv workspace",
    "services/ holds no packages; the root pyproject dev group, uv sources, import-linter lists and .coverage-baseline.json name no sample service; uv.lock is regenerated.",
    "git rm services/example-service, ml-service, workflow-service, link-summarizer; keep services/.gitkeep; run python3 scripts/sync_services.py --write so the import-linter contracts, coverage baseline and Prometheus targets drop the samples without empty module lists; confirm uv and pytest testpaths accept an empty services/; run uv lock; run make check.",
    "! ls services/*/pyproject.toml 2>/dev/null && uv lock --check && uv run lint-imports && uv run pytest -q",
    deps="d_samples f_resources f_worker f_testkit h_agent_store h_agent_router h_agent_bus h_agent_worker h_agent_metrics h_fake_mode g_canary",
    ctx="S1: 1956 Python source lines across the four samples; S4 lists the references outside services/.",
)
L(
    "r_compose",
    "P8",
    1,
    "Remove the sample services from compose",
    "docker-compose.yml, docker-compose.prod.yml and prometheus.yml contain no sample service, worker or MLflow entry, and the infra-only stack still validates.",
    "Delete example-service, example-worker, ml-service, mlflow (and mlflow_data) entries and the include lines for the sample compose files; delete the sample Prometheus scrape jobs; replace the sample-service queries in infra/grafana/provisioning/dashboards/scaffold-metrics.json with service-label queries; run docker compose config.",
    f"test -f docker-compose.prod.yml && test -f infra/grafana/provisioning/dashboards/scaffold-metrics.json && ! grep -n -E '{SAMPLE_RE}|mlflow' docker-compose.yml docker-compose.prod.yml infra/prometheus/prometheus.yml infra/prometheus/rules.yml infra/grafana/provisioning/dashboards/*.json && docker compose config -q",
    deps="d_samples",
    preds="r_py",
    ctx="S4: compose services example-service, ml-service, example-worker, mlflow, plus includes for workflow-service and link-summarizer.",
)
L(
    "r_ui",
    "P8",
    1,
    "Reduce ui-app to the showcase shell",
    "ui-app keeps Home and Showcase; the Items, Events, Models and Runs pages, their API client functions, tests and e2e specs are deleted.",
    "Delete the four pages and their tests under frontend/ui-app/src/pages, the matching functions in src/api/client.ts and generated clients, and the e2e specs; update routing and size-limit budgets.",
    "! ls frontend/ui-app/src/pages/Items.tsx frontend/ui-app/src/pages/Events.tsx frontend/ui-app/src/pages/Models.tsx frontend/ui-app/src/pages/Runs.tsx 2>/dev/null && pnpm --filter @scaffold/ui-app test && pnpm --filter @scaffold/ui-app build",
    deps="d_samples",
    ctx="S3: ui-app pages Items, Events (example-service), Models (ml-service), Runs (workflow-service); Showcase hosts the design-system acceptance.",
)
L(
    "r_tests",
    "P8",
    1,
    "Retarget the repo tests off the sample services",
    "No test under tests/ or libs/*/tests references a sample service; compose, prod-compose, pool-budget and snapshot tests assert the infra-only stack or the canary.",
    "Edit tests/test_compose_scalable.py, test_prod_compose.py, test_workflow_fake_compose.py (delete or retarget to the canary), test_openapi_snapshot.py, test_pool_budget.py, test_agent_context.py and libs/scaffold-service/tests/test_log_fields.py.",
    f"! git grep -n -E '{SAMPLE_RE}' -- tests libs && uv run pytest -q",
    deps="r_py r_compose g_canary",
)
L(
    "r_scripts",
    "P8",
    1,
    "Retarget the build tooling off the sample services",
    "No script, Makefile target, CI workflow or dependabot entry references a sample service, and the fast tier passes.",
    "Edit scripts/gen_api.sh, gen_api_docs.py, openapi_snapshot.py, load-test.sh, check_licenses.py, Makefile, .github/workflows/ci.yml and .github/dependabot.yml so they iterate over services/* (empty is valid) instead of naming services.",
    f"! git grep -n -E '{SAMPLE_RE}' -- scripts Makefile .github && make check",
    deps="r_py r_compose",
)
L(
    "r_docs",
    "P8",
    2,
    "Rewrite the architecture docs for a service-less scaffold",
    "README, AGENTS.md, ROADMAP and docs/ (architecture, guides, specs, API, configuration) describe the scaffold as libs plus generator plus infra, with no sample service; ADRs, CHANGELOG and FINAL_REPORT stay as history.",
    "Update the system diagram and request flow in docs/architecture/ARCHITECTURE.md around a generated service; update REPO_STRUCTURE, TECH_STACK, LIBS_INDEX (python3 scripts/gen_libs_index.py), guides and specs; add a CHANGELOG entry.",
    f"! git grep -l -E '{SAMPLE_RE}' -- README.md AGENTS.md ROADMAP.md docs ':!docs/adr' && python3 scripts/verify_docs.py",
    deps="r_py r_compose r_ui",
)
L(
    "r_load",
    "P8",
    2,
    "Replace the sample load profiles with a canary profile",
    "tests/load holds one canary locustfile that exercises the generated service's list, create and agent-run routes, and make load-test PROFILE=canary runs it.",
    "Replace tests/load/locustfile.py and locustfile_workflow.py with locustfile_canary.py; update scripts/load-test.sh profiles and tests/load/budgets.json keys.",
    "test -f tests/load/locustfile_canary.py && ! git grep -n -E '"
    + SAMPLE_RE
    + "' -- tests/load scripts/load-test.sh",
    deps="g_canary r_scripts",
)

# ---------------------------------------------------------------- P9 generator and redundancy guardrails
L(
    "g_features",
    "P9",
    1,
    "Add feature flags to the service generator",
    "`make new-service name=<svc> features=db,cache,queue,worker,agent` composes template fragments that wire scaffold_service.resources, scaffold_queue.worker and the scaffold-agent runtime, including migrations, compose services and tests per feature; no flag yields the minimal service.",
    "Add templates/service/features/<feature>/ fragments and extend scripts/new_service.py to render them; extend tests/test_new_service.py with test_features_* cases rendering each feature alone plus all features together (not every combination).",
    "uv run pytest tests/test_new_service.py -q -k features",
    deps="t_template f_settings f_resources f_worker f_testkit h_agent_store h_agent_router h_agent_bus h_agent_worker h_agent_metrics h_fake_mode",
    ctx="S6, S8: the template emits only /ping; example-service's wiring was hand-written.",
)
L(
    "g_register",
    "P9",
    1,
    "Derive every service registration from services/ in one sync script",
    "scripts/sync_services.py --write derives the import-linter root packages and contracts, the coverage baseline entries, one Prometheus file_sd target per service, and the typed-client list from `ls services/*`; --check fails when any of them drifts, catching services created by hand. new_service calls --write; the battery and CI call --check.",
    "Write the script and tests/test_sync_services.py (empty services/, one service, two services, hand-added drift). With fewer than two services, omit the independence contract and with none, omit the forbidden list, so import-linter never sees an empty module list. Switch prometheus.yml to file_sd_configs over infra/prometheus/targets/*.json (confirm file_sd_configs in the Prometheus docs first). Call --write from scripts/new_service.py; add a battery stage.",
    "python3 scripts/sync_services.py --check && uv run pytest tests/test_sync_services.py -q",
    preds="g_features",
    ctx="S8: link-summarizer was generated but is in neither import-linter contract and has no Prometheus job. Advisor review v2: one source of truth instead of line-scanning edits plus a separate checker.",
)
L(
    "g_canary",
    "P9",
    1,
    "Add a template canary that verifies an all-features generated service",
    "make template-canary generates a throwaway service with every feature into a temporary copy of the working tree, runs its tests, lint, types, import contracts, registration check and coverage floor, then deletes the copy; the battery runs it. It is the end-to-end proof that replaces the sample services, so the samples are deleted only after it passes.",
    "Write scripts/template_canary.sh: copy the working tree (git ls-files -co --exclude-standard | rsync --files-from=-) into $TMPDIR so uncommitted template and lib edits are tested, uv sync, make new-service name=canary features=db,cache,queue,worker,agent, make check plus the gates, then delete the copy. Add the Makefile target and a battery stage; record its wall-clock in the battery artifact. The canary is never committed.",
    "make template-canary && grep -q template-canary scripts/verify_all.sh",
    deps="g_features g_register",
    ctx="S9: with no shipped services, nothing else proves the generator output end to end.",
)
L(
    "g_canary_compose",
    "P9",
    2,
    "Add a compose smoke for the template canary",
    "make template-canary-e2e builds the canary image, starts it with the infra stack, checks /health/ready, a list endpoint and an agent run, then tears it down.",
    "Extend scripts/template_canary.sh with an --e2e mode using the generated compose fragment; write the transcript to ~/.agents/verification/canary/<UTC>/.",
    "make template-canary-e2e",
    deps="g_canary r_compose",
    imp=STACK_IMP,
)
L(
    "g_dup",
    "P9",
    1,
    "Add a cross-package duplication gate with jscpd",
    "A jscpd gate over libs, services, scripts and frontend sources fails when copied blocks exceed the threshold, so a generated service duplicating lib or sibling code is rejected.",
    "Add jscpd as a pinned root dev dependency and .jscpd.json (formats python, typescript, tsx; minTokens 50; threshold set from a measured baseline after r_py). Scan libs, scripts, frontend sources and service-authored code; ignore generator-owned files (services/*/src/*/main.py, config.py, compose.yml, which are identical by design), generated clients, migrations and test fixtures. Add a 'dup' stage to scripts/verify_all.sh and CI; record the baseline in docs/quality/duplication-baseline.md.",
    "test -f .jscpd.json && grep -q jscpd scripts/verify_all.sh && pnpm exec jscpd --config .jscpd.json",
    deps="r_py",
    ctx="jscpd tokenizes 224 formats; config example formats javascript, typescript, python (https://jscpd.dev/reference/config-file). deptry rejected: uv workspace support is an open draft PR (osprey-oss/deptry#1547).",
)
L(
    "g_ruff",
    "P9",
    2,
    "Tighten the ruff rule set",
    "Ruff additionally enforces C90 (max-complexity 10), BLE, PERF, PT, RET and T20 across libs, scripts and generated services, with zero violations.",
    "Add the codes to [tool.ruff.lint] select with [tool.ruff.lint.mccabe] max-complexity = 10; fix the violations (35 measured on libs+services 2026-12-13: BLE001 11, PT018 6, PT011 6, C901 4, PT001 4, PT017 2, PERF401 1, PT012 1).",
    "grep -q '\"C90\"' pyproject.toml && uv run ruff check .",
    deps="r_py",
)

# ---------------------------------------------------------------- P2 performance and scalability
L(
    "p_list",
    "P2",
    1,
    "Serve the runs list as keyset pages with a batched event fetch",
    "The scaffold-agent runs router returns Page[RunView] using at most two SQL statements per page (one page of runs, one batched event fetch for those runs), with status still computed by derive_status.",
    "Add SqlRunStore.list_run_page(limit, after) and a batched events-for-runs query in libs/scaffold-agent; change build_runs_router's list route to use f_page's limit_param and cursor codec. Add tests/test_list_runs_paged.py counting SQL statements with a before_cursor_execute listener (at most 2 per page) and walking two pages.",
    "uv run pytest libs/scaffold-agent/tests/test_list_runs_paged.py -q",
    deps="f_page h_agent_router h_agent_store",
    ctx="E1: p95 3488.4 ms in docs/PERFORMANCE.md; list_runs called _view per run.",
)
L(
    "p_budget",
    "P2",
    1,
    "Commit p95 budgets for the canary load profile",
    "tests/load/budgets.json holds p95 budgets for the canary's list, create and runs-list routes, measured on the paged implementation, and docs/PERFORMANCE.md shows the run.",
    "Run the canary compose smoke, then `make load-test PROFILE=canary`; set each budget to the measured p95 x 1.5 rounded up to 10 ms; replace the sample-service tables in docs/PERFORMANCE.md with the canary artifact path.",
    "grep -q canary tests/load/budgets.json && make load-test PROFILE=canary",
    deps="p_list r_load g_canary_compose",
    imp=STACK_IMP,
)
L(
    "p_status_col",
    "P2",
    3,
    "Add a denormalised status column to the runs table",
    "Only if p_budget misses: runs.status is written in the same transaction as each terminal event, so the list stops reading events.",
    "Add the column to the scaffold-agent migration template with a backfill computed by derive_status; update the event-append path in SqlRunStore so every terminal path writes status. Add tests/test_run_status_column.py asserting backfill equals derive_status for every fixture run.",
    "uv run pytest libs/scaffold-agent/tests/test_run_status_column.py -q",
    deps="p_budget",
    ctx="Advisor review 2026-12-13: do not add ahead of need; derive_status stays the single source of semantics.",
    imp="Conditional: if p_budget meets its budget, run `bd update <id> --status deferred` with trigger 'runs-list p95 over budget' and this DoD as the verify line.",
)
L(
    "p_cache_sf",
    "P2",
    2,
    "Add single-flight get_or_load_json to scaffold-cache",
    "Cache.get_or_load_json(key, loader, ttl, jitter) calls the loader once per key per process under concurrent misses and spreads expiry with TTL jitter.",
    "Implement a per-key asyncio.Lock map (WeakValueDictionary so it stays bounded) in libs/scaffold-cache/src/scaffold_cache/cache.py; add tests/test_single_flight.py: 50 concurrent misses call the loader once; a loader error releases waiters and is re-raised.",
    "uv run pytest libs/scaffold-cache/tests/test_single_flight.py -q",
    ctx="E10.",
)
L(
    "p_asgi_metrics",
    "P2",
    2,
    "Rewrite MetricsMiddleware as pure ASGI middleware",
    "Request metrics are recorded by a pure ASGI middleware with the same labels and route-template cardinality rule.",
    "Replace BaseHTTPMiddleware in libs/scaffold-service/src/scaffold_service/metrics.py with an ASGI callable that wraps send to capture the status code; keep the unmatched-route label. Add tests/test_metrics_asgi.py covering streaming (SSE) responses.",
    "uv run pytest libs/scaffold-service/tests/test_metrics_asgi.py -q",
    deps="s_mw",
    imp="Conditional on the s_mw verdict: if the benchmark shows no material gain, set this bead to deferred with the verdict quoted instead of implementing.",
)
L(
    "p_asgi_headers",
    "P2",
    3,
    "Move the security headers into pure ASGI middleware",
    "Strict-Transport-Security and X-Content-Type-Options are added by an ASGI middleware, removing the @app.middleware('http') layer.",
    "Add security_headers.py in libs/scaffold-service/src/scaffold_service and register it in create_service_app; add tests/test_security_headers.py including an SSE response.",
    "uv run pytest libs/scaffold-service/tests/test_security_headers.py -q",
    deps="s_mw",
    imp="Conditional on the s_mw verdict, as for p_asgi_metrics.",
)
L(
    "p_scale",
    "P2",
    2,
    "Re-run the two-replica scale proof on the canary service",
    "docs/PERFORMANCE.md records a clean two-replica canary run with zero failures and no outage window.",
    "Start the canary compose smoke with `--scale canary=2 --no-recreate --wait`; confirm two healthy replicas; run `make load-test PROFILE=canary`; replace the E13 caveat in docs/PERFORMANCE.md with the new artifact path.",
    "grep -q 'Clean two-replica run' docs/PERFORMANCE.md && make load-test PROFILE=canary",
    deps="f_drain g_canary_compose r_load",
    ctx="E13.",
    imp=STACK_IMP,
)

# ---------------------------------------------------------------- P3 logging
L(
    "l_thread",
    "P3",
    1,
    "Make LokiHandler.emit safe from non-loop threads",
    "Records logged from worker threads are handed to the event loop with call_soon_threadsafe, so emit never touches the asyncio.Queue off its loop thread.",
    "In libs/scaffold-logging/src/scaffold_logging/handler.py capture the running loop and its thread id in start(); in emit, enqueue directly on the loop thread, otherwise schedule the enqueue with loop.call_soon_threadsafe; before start(), keep the current behaviour. Add tests/test_thread_safety.py: 8 threads x 1000 records gives shipped + dropped == 8000 with no RuntimeError.",
    "uv run pytest libs/scaffold-logging/tests/test_thread_safety.py -q",
    ctx="E5. 'asyncio queues are not thread-safe' https://docs.python.org/3/library/asyncio-queue.html. Probe this session: 200/200 shipped from one thread (no observed loss).",
)
L(
    "l_dropmetric",
    "P3",
    2,
    "Export dropped log records as a Prometheus counter",
    "/metrics exposes log_records_dropped_total, incremented whenever LokiHandler drops a record.",
    "Add an on_drop callback parameter to LokiHandler; wire it in libs/scaffold-service/src/scaffold_service/logging.py to a Counter. Add tests/test_log_drop_metric.py filling a size-1 queue and scraping /metrics.",
    "uv run pytest libs/scaffold-service/tests/test_log_drop_metric.py -q",
    preds="l_thread",
    ctx="E5: handler.py self.dropped is an attribute only.",
)
L(
    "l_errlog",
    "P3",
    2,
    "Log server errors with structured problem fields",
    "Every 5xx problem response is logged once with status, problem type, route template and correlation id as JSON fields.",
    "Pass extra fields from the handlers in app.py; assert them in tests/test_error_log_fields.py through the JSON formatter in scaffold_service/logging.py.",
    "uv run pytest libs/scaffold-service/tests/test_error_log_fields.py -q",
    deps="f_handlers",
)

# ---------------------------------------------------------------- P4 observability and monitoring
L(
    "o_rules_test",
    "P4",
    1,
    "Add promtool unit tests for the Prometheus alert rules",
    "make rules-test runs unit tests covering each alert rule in its single evaluation home, and the battery runs it.",
    "Write infra/prometheus/rules.test.yml with firing and non-firing series per alert; add a rules-test target running promtool from the pinned prometheus image digest in docker-compose.yml; add it to scripts/verify_all.sh.",
    "make rules-test",
    deps="s_alert",
    ctx="E6: no promtool reference in tests, scripts, Makefile or CI.",
    imp="Needs Docker to run promtool from the pinned image. If the alert-delivery ADR moves rules to Grafana, rules-test validates the provisioned Grafana rules instead, so rules are never evaluated by two engines.",
)
L(
    "o_pool",
    "P4",
    2,
    "Export DB pool checkout metrics from scaffold-db",
    "Services expose db_pool_checked_out and db_pool_size gauges read from the SQLAlchemy pool at scrape time.",
    "Add a collector factory in libs/scaffold-db/src/scaffold_db (reads engine.pool.checkedout() and size()); register it from scaffold_service.resources when an engine is built. Add tests/test_pool_metrics.py.",
    "uv run pytest libs/scaffold-db/tests/test_pool_metrics.py -q",
    preds="f_resources",
    ctx="E7.",
)
L(
    "o_consumer",
    "P4",
    2,
    "Export JetStream consumer backlog from scaffold-queue",
    "Consumers expose queue_consumer_pending{consumer} from consumer_info, refreshed on a bounded interval.",
    "Add the gauge and a periodic refresh task to libs/scaffold-queue/src/scaffold_queue/consumer.py; add tests/test_consumer_pending_metric.py with a fake JetStream context.",
    "uv run pytest libs/scaffold-queue/tests/test_consumer_pending_metric.py -q",
    ctx="E7.",
)
L(
    "o_procmem",
    "P4",
    2,
    "Probe process memory metrics on the canary service",
    "An integration test confirms the canary's /metrics exposes process_resident_memory_bytes inside its container.",
    "Add tests/test_metrics_process.py (RUN_INTEGRATION-gated, like the existing integration tests) scraping the canary through Traefik during the compose smoke.",
    "RUN_INTEGRATION=1 uv run pytest tests/test_metrics_process.py -q",
    deps="g_canary_compose",
    ctx="prometheus_client generate_latest() in scaffold_service/metrics.py uses the default registry.",
    imp=STACK_IMP,
)
L(
    "o_dash",
    "P4",
    2,
    "Add saturation panels to the service dashboard",
    "infra/grafana/provisioning/dashboards/service-red.json shows DB pool use, consumer backlog, RSS versus limit and dropped logs per service, keyed by the service label so generated services appear without edits.",
    "Add four panels using the new metric names; keep labels aligned with ADR-0010 (service, job).",
    "grep -q db_pool_checked_out infra/grafana/provisioning/dashboards/service-red.json && uv run pytest tests/test_dashboards.py -q",
    deps="o_pool o_consumer l_dropmetric",
)
L(
    "o_alerts",
    "P4",
    2,
    "Add saturation alert rules with unit tests",
    "The alert rules carry DbPoolSaturated, ConsumerBacklogHigh, LogRecordsDropped and MemoryNearLimit, each covered by a rules test.",
    "Add the four rules and their unit tests; MemoryNearLimit compares process_resident_memory_bytes against the limits from m_limits.",
    "grep -q DbPoolSaturated infra/prometheus/rules.yml && make rules-test",
    deps="o_rules_test o_pool o_consumer l_dropmetric m_limits",
)
L(
    "o_deliver",
    "P4",
    1,
    "Implement the alert delivery path chosen in the ADR",
    "Alerts reach the contact point named in the alert-delivery ADR, provisioned from code.",
    "Implement the ADR's option (for option A: infra/grafana/provisioning/alerting contact points and policies, secrets from OpenBao or env per ADR-0009); add tests/test_alert_provisioning.py asserting the provisioning files parse and reference every rule name.",
    "uv run pytest tests/test_alert_provisioning.py -q",
    deps="s_alert",
    imp="Human gate H-alert: the contact-point secret is owner-supplied; build and config-validate, and leave the live notification step OPEN with trigger 'secret present in OpenBao'.",
)
L(
    "o_trace",
    "P4",
    3,
    "Instrument generated services with OpenTelemetry tracing",
    "Deferred under ADR-0010: when a deployment built from the scaffold has a request chain spanning more than 3 services, FastAPI, httpx and SQLAlchemy spans export via OTLP with the correlation id mapped onto the trace.",
    "When the trigger fires: record a superseding ADR, add the instrumentation in scaffold-service, and add tests/test_tracing.py with an in-memory span exporter.",
    "uv run pytest libs/scaffold-service/tests/test_tracing.py -q",
    ctx="OTel contrib instrumentations: https://github.com/open-telemetry/opentelemetry-python-contrib/blob/main/instrumentation/README.md",
    imp="Deferred. Trigger: a generated deployment with a request chain over 3 services, or a latency question correlation-id joins cannot answer (ADR-0010). Verify: the DoD above.",
)
L(
    "o_slo",
    "P4",
    3,
    "Add availability SLO burn-rate alerts",
    "Recording rules compute per-service availability, and multi-window burn-rate alerts fire on fast and slow budget burn, keyed by the service label.",
    "Add recording rules and two burn-rate alerts with unit tests; state the SLO target in docs/PERFORMANCE.md.",
    "grep -q SloBurnRateFast infra/prometheus/rules.yml && make rules-test",
    deps="o_rules_test",
)

# ---------------------------------------------------------------- P5 memory
L(
    "m_limits",
    "P5",
    1,
    "Set memory limits on every compose service",
    "Every infra service in docker-compose.yml and every generated compose fragment declares a memory limit taken from the measured baseline, enforced by a test.",
    "Apply the proposed limits from docs/perf/memory-baseline.md as deploy.resources.limits.memory; add tests/test_compose_memory_limits.py parsing all compose files (including a rendered canary fragment) and failing on any service without a limit.",
    "uv run pytest tests/test_compose_memory_limits.py -q",
    deps="s_mem",
    ctx="E9.",
)
L(
    "m_alloc",
    "P5",
    3,
    "Apply the allocator setting from the memory baseline",
    "infra/docker/python-service.Dockerfile sets MALLOC_ARENA_MAX to the value the baseline verdict chose, with before and after RSS recorded.",
    "Set the ENV line from 'Allocator verdict:'; rebuild; add an 'After' section with RSS under the same load to docs/perf/memory-baseline.md.",
    "grep -q MALLOC_ARENA_MAX infra/docker/python-service.Dockerfile && grep -q '^## After' docs/perf/memory-baseline.md",
    deps="s_mem",
    imp=STACK_IMP
    + " Conditional: if the verdict is 'no change', set deferred with the verdict quoted. jemalloc is out of scope: it adds an image dependency governed by ADR-0003 and ADR-0006.",
)
L(
    "m_bounded",
    "P5",
    2,
    "Audit in-process collections for unbounded growth",
    "docs/perf/bounded-memory-audit.md lists every long-lived dict, list, set or queue in libs with its bound, and names each unbounded one.",
    "After the P8 harvest, search libs/*/src for module-level and instance collections that outlive a request (fan-out subscribers, SSE queues, limiter maps, caches, single-flight locks); record file:line, owner, bound. Each unbounded entry gets a follow-up bead under P5.",
    "test -s docs/perf/bounded-memory-audit.md && grep -q '^Unbounded:' docs/perf/bounded-memory-audit.md",
    preds="r_py",
    typ="spike",
)
L(
    "m_soak",
    "P5",
    2,
    "Add a soak test that checks RSS growth",
    "make soak runs the canary profile for 30 minutes, samples container RSS each minute and fails if RSS grows more than 10 percent after a 5-minute warm-up.",
    "Add scripts/soak.sh reusing the canary locustfile and docker stats; write the samples to ~/.agents/verification/soak/<UTC>/; add the Makefile target; run it once.",
    "make soak",
    deps="m_limits g_canary_compose r_load",
    imp=STACK_IMP + " Runtime about 35 minutes.",
)

# ---------------------------------------------------------------- P6 testability and agentic guardrails
L(
    "t_template",
    "P6",
    1,
    "Extend the service template with the API convention patterns",
    "The base template renders declarative settings, a paginated list route, problem-details errors, an Idempotency-Key POST, and tests for each using the shared test kit.",
    "Edit templates/service/src/__pkg__/config.py.tmpl (one declaration per field), api.py.tmpl, and add tests/test_list.py.tmpl and tests/test_errors.py.tmpl; extend tests/test_new_service.py to render a service and run its generated tests.",
    "grep -q 'Page\\[' templates/service/src/__pkg__/api.py.tmpl && uv run pytest tests/test_new_service.py -q",
    deps="f_page f_handlers f_idem f_settings f_testkit",
    ctx="E12: api.py.tmpl contains only /ping; S5 triple-declared settings.",
)
L(
    "t_tmpl_mem",
    "P6",
    2,
    "Add a memory limit default to the compose template",
    "templates/service/compose.yml.tmpl renders a documented default memory limit (256M), refined later from the measured baseline.",
    "Add deploy.resources.limits.memory: 256M with a comment pointing at docs/perf/memory-baseline.md; extend tests/test_new_service.py to assert the rendered limit.",
    "grep -q 'memory:' templates/service/compose.yml.tmpl && uv run pytest tests/test_new_service.py -q",
    preds="m_limits",
    ctx="Advisor review 2026-12-13: keep the template off the live-stack chain.",
)
L(
    "t_conv_gate",
    "P6",
    1,
    "Add an API-conventions gate over generated OpenAPI",
    "scripts/check_api_conventions.py fails when a list endpoint lacks a bounded limit parameter or a 4xx/5xx response is not application/problem+json; it runs over every services/*/openapi.json and over the canary's OpenAPI in make template-canary.",
    "Write the checker; add tests/test_check_api_conventions.py with passing and failing fixtures; call it from scripts/template_canary.sh and register it in scripts/verify_all.sh and CI.",
    "python3 scripts/check_api_conventions.py && uv run pytest tests/test_check_api_conventions.py -q",
    deps="f_422_schema g_canary p_list",
    ctx="E12; ADR from d_api.",
)
L(
    "t_cov_core",
    "P6",
    1,
    "Raise scaffold-core coverage to 90 percent",
    "scaffold_core line coverage is at least 90 percent with behaviour tests, not import-only tests.",
    "Cover correlation.py, pooling.py and errors.py branches in libs/scaffold-core/tests; refresh .coverage-baseline.json with scripts/coverage_baseline.py.",
    "uv run pytest libs/scaffold-core --cov=scaffold_core --cov-fail-under=90 -q",
    ctx="E11: baseline 67.65.",
    preds="f_errstatus",
)
L(
    "t_cov_cache",
    "P6",
    2,
    "Raise scaffold-cache coverage to 90 percent",
    "scaffold_cache line coverage is at least 90 percent.",
    "Cover remaining branches in libs/scaffold-cache/tests; refresh the baseline.",
    "uv run pytest libs/scaffold-cache --cov=scaffold_cache --cov-fail-under=90 -q",
    ctx="E11: baseline 89.19.",
    preds="p_cache_sf",
)
L(
    "t_cov_logging",
    "P6",
    2,
    "Raise scaffold-logging coverage to 90 percent",
    "scaffold_logging line coverage is at least 90 percent.",
    "Cover flush failure, shutdown drain and queue-full paths in libs/scaffold-logging/tests; refresh the baseline.",
    "uv run pytest libs/scaffold-logging --cov=scaffold_logging --cov-fail-under=90 -q",
    ctx="E11: baseline 87.32.",
    preds="l_thread",
)
L(
    "t_cov_floor",
    "P6",
    1,
    "Add absolute coverage floors to the coverage gate",
    "scripts/check_coverage.py fails any lib below 90 percent, and make template-canary fails a generated service below 80 percent, in addition to the ratchet.",
    "Add the lib floor to scripts/check_coverage.py and the service floor to scripts/template_canary.sh; extend tests/test_check_coverage.py with floor cases.",
    "uv run pytest tests/test_check_coverage.py -q -k floor && python3 scripts/check_coverage.py",
    deps="t_cov_core t_cov_cache t_cov_logging g_canary",
)
L(
    "t_strict",
    "P6",
    2,
    "Enable mypy strict mode for the libs",
    "pyproject.toml enables strict checking for every scaffold lib package and for generated services, and the typecheck gate passes.",
    "Add a [[tool.mypy.overrides]] block with strict settings for scaffold_* modules; fix the errors counted in the baseline; make the template render strict-clean code.",
    "grep -q 'strict = true' pyproject.toml && uv run mypy --strict libs/*/src",
    deps="s_strict",
    imp="Size set by docs/quality/mypy-strict-baseline.md; if the total exceeds 50 errors, split into one bead per lib under P6 before starting and make this bead depend on them.",
)
L(
    "t_fault",
    "P6",
    1,
    "Add a dependency fault drill on the canary",
    "make fault-drill stops Redis, then NATS, while the canary runs and asserts degraded but correct behaviour (reads fall back to the DB, readiness 503, event POST returns a 503 problem), then restores the stack.",
    "Write scripts/fault_drill.sh with curl probes through Traefik and docker compose stop/start; write the transcript to ~/.agents/verification/fault-drill/<UTC>/.",
    "make fault-drill",
    deps="f_ready g_canary_compose",
    imp=STACK_IMP,
)
L(
    "t_skill",
    "P6",
    2,
    "Document the reuse-first workflow in the scaffold skills",
    ".agents/skills/scaffold-new-work and .agents/skills/research-and-reuse tell agents to generate services only with make new-service and features, reuse libs and the test kit, follow the API conventions, and run the conventions, registration and duplication gates.",
    "Rewrite the 'Add a service' section and add 'API conventions' and 'No duplication' sections linking the ADRs and naming check_api_conventions.py, sync_services.py --check and jscpd.",
    "python3 scripts/check_skills.py && grep -q 'sync_services' .agents/skills/scaffold-new-work/SKILL.md && grep -q jscpd .agents/skills/research-and-reuse/SKILL.md",
    deps="g_features t_conv_gate g_register g_dup a_move a_skill_lint",
)

# ---------------------------------------------------------------- P7 docs and close-out
L(
    "x_arch",
    "P7",
    2,
    "Add the generator-first rules to ARCHITECTURE.md",
    "docs/architecture/ARCHITECTURE.md rules 17 to 19 state that services come only from the generator and are registered in every gate, the problem-details error contract, and bounded paginated lists, each naming its gate.",
    "Append the three rules after rule 16 naming sync_services.py --check, check_api_conventions.py and make template-canary.",
    "grep -q '^17\\. ' docs/architecture/ARCHITECTURE.md && grep -q '^19\\. ' docs/architecture/ARCHITECTURE.md && python3 scripts/verify_docs.py",
    deps="t_conv_gate g_register r_docs",
)
L(
    "x_arch_mem",
    "P7",
    3,
    "Add the memory-limit rule to ARCHITECTURE.md",
    "docs/architecture/ARCHITECTURE.md rule 20 requires a measured memory limit on every compose service and names tests/test_compose_memory_limits.py as its gate.",
    "Append rule 20 after the generator and API rules.",
    "grep -q '^20\\. ' docs/architecture/ARCHITECTURE.md && python3 scripts/verify_docs.py",
    deps="m_limits x_arch",
    imp="Follows the live-stack chain through m_limits (H-stack); not a dependency of x_battery.",
)
L(
    "x_gates",
    "P7",
    2,
    "List the new gates in QUALITY_REVIEW.md",
    "docs/QUALITY_REVIEW.md's enforcement table has rows for template-canary, sync_services --check, sync_agent_files --check, check_doc_refs, jscpd, check_api_conventions, rules-test, the ruff additions and the coverage floors.",
    "Add the rows with their config files, matching the existing table format; remove per-sample-service review sections.",
    "grep -q 'sync_services' docs/QUALITY_REVIEW.md && grep -q 'jscpd' docs/QUALITY_REVIEW.md && python3 scripts/verify_docs.py",
    deps="t_conv_gate o_rules_test t_cov_floor g_register g_dup g_ruff g_canary a_sync g_doc_cmds",
)
L(
    "x_measure",
    "P7",
    3,
    "Cite the live-stack measurement artifacts in QUALITY_REVIEW.md",
    "docs/QUALITY_REVIEW.md cites the canary load run, the memory baseline, the soak and fault-drill transcripts, and the memory-limit gate.",
    "Add a 'Measurements (2026-12)' section with the artifact paths from p_budget, s_mem, m_soak and t_fault.",
    "grep -q 'Measurements (2026-12)' docs/QUALITY_REVIEW.md && python3 scripts/verify_docs.py",
    deps="p_budget m_soak t_fault x_gates",
    imp=STACK_IMP + " Not a dependency of x_battery.",
)
L(
    "x_battery",
    "P7",
    1,
    "Run the full verify battery",
    "make verify passes with every new gate included (template canary, registration, duplication, conventions, rules), and the raw artifact path is quoted in the close comment.",
    "Run make verify; if any stage fails, file a bug bead under the owning phase instead of closing this one.",
    "test -f scripts/check_api_conventions.py && grep -q template-canary scripts/verify_all.sh && make verify",
    deps="x_arch x_gates t_strict t_cov_floor t_skill t_tmpl_mem ui_err g_dup g_ruff g_register r_docs r_tests r_scripts a_agents a_context a_sync a_llms a_claude a_route_fixture g_doc_cmds dg_hub dg_tutorial_test dg_libref",
)

# ---------------------------------------------------------------- P10 agent-ready documentation and request routing
DOCS_CTX = "D1-D8 in plan section 1c."


def SKILL(key, pri, name, title, purpose, steps, marker, deps, ctx=""):
    """A workflow skill bead: one request class, one SKILL.md under .agents/skills."""
    L(
        key,
        "P10",
        pri,
        title,
        f".agents/skills/{name}/SKILL.md tells an agent how to handle {purpose}, with the required sections (When to use, Clarify, Steps, Gates, Done when) and a description that names the request phrases that should trigger it.",
        f"Write the skill: clarify once with recommended defaults (AGENTS.md rule), then {steps} Link the guides instead of repeating them; name only commands that exist.",
        f"python3 scripts/check_skills.py && grep -q '{marker}' .agents/skills/{name}/SKILL.md",
        deps=f"a_move a_skill_lint {deps}".strip(),
        ctx=f"{DOCS_CTX} {ctx}".strip(),
    )


def GUIDE(key, pri, path, title, what, sections, deps, preds="", ctx=""):
    """A guide bead: the file exists, carries its required sections, and is a named doc."""
    checks = " && ".join(f"grep -q '^## {s}' {path}" for s in sections)
    L(
        key,
        "P10",
        pri,
        title,
        what,
        f"Write {path} with the sections {', '.join(sections)}; add it to NAMED_DOCS in scripts/verify_docs.py and link it from docs/README.md. Each command it names must pass scripts/check_doc_refs.py.",
        f"test -s {path} && {checks} && grep -q '{path.split('/')[-1]}' scripts/verify_docs.py && python3 scripts/verify_docs.py",
        deps=f"g_doc_cmds {deps}".strip(),
        preds=preds,
        ctx=f"{DOCS_CTX} {ctx}".strip(),
    )


L(
    "d_docs",
    "P10",
    1,
    "Record the agent-guidance documentation ADR",
    "An ADR fixes the layering: AGENTS.md is a short router plus golden rules; .agents/skills holds one procedure per request class; docs/guides holds tutorials, how-to guides, reference and explanation for humans; harness files (CLAUDE.md, copilot-instructions, Cursor rules, .claude/skills) are generated or pointer-only and never hand-edited; the AGENTS.md line budget counts only its hand-written section.",
    'Run `make adr TITLE="Documentation and agent guidance: router, skills, guides"`; record the harness discovery facts from s_harness, the canonical skill directory, the line budget for AGENTS.md, and the rule that skills link guides instead of copying them.',
    "grep -q 'Documentation and agent guidance: router, skills, guides' docs/adr/ADR.md && python3 scripts/verify_docs.py",
    preds="s_harness",
    ctx=DOCS_CTX,
    typ="decision",
)
L(
    "s_harness",
    "P10",
    1,
    "Verify the discovery paths of each supported harness",
    "docs/guides/AGENT_HARNESSES.md states, with a cited source per row, which instruction file and which project skill directory pi, Claude Code, Codex, Cursor, Copilot and Antigravity read; whether CLAUDE.md honours an @AGENTS.md import; whether Claude Code follows symlinked skills; and whether Cursor needs an always-apply .cursor/rules/*.mdc to open linked skills. Each row ends with 'Verified' or 'Open gap'.",
    "Read each harness's documentation (cite URL and quote) and run one probe per locally installed harness; record any harness that cannot be verified as an open gap rather than guessing.",
    "test -s docs/guides/AGENT_HARNESSES.md && grep -q -E 'Antigravity.*(Verified|Open gap)' docs/guides/AGENT_HARNESSES.md && grep -q -E 'Copilot.*(Verified|Open gap)' docs/guides/AGENT_HARNESSES.md && grep -q 'https://' docs/guides/AGENT_HARNESSES.md",
    ctx=DOCS_CTX
    + " D3 sources: pi skills.md (.agents/skills, .pi/skills); https://code.claude.com/docs/en/skills (.claude/skills); openai/codex PR #10317 (.agents/skills); https://cursor.com/cn/docs/rules (AGENTS.md, .cursor/rules). Antigravity unverified (search rate-limited 2026-12-13).",
    typ="spike",
)
L(
    "a_move",
    "P10",
    1,
    "Move the repo skills into .agents/skills",
    "The four repo-owned skills (intake, plan-from-spec, research-and-reuse, scaffold-new-work) live in .agents/skills next to the beads and gitnexus skills, where pi and Codex discover them; skills/ is gone.",
    "git mv skills/<name> .agents/skills/<name>; point scripts/check_skills.py, docs/guides/AGENT_OPERATING_MODEL.md and every link at the new path; keep the managed beads and gitnexus skills untouched.",
    "test -f .agents/skills/intake/SKILL.md && test ! -d skills && python3 scripts/check_skills.py",
    deps="d_docs",
    ctx=DOCS_CTX + " D2: no harness discovers skills/; AGENTS.md never links it.",
)
L(
    "a_skill_lint",
    "P10",
    1,
    "Enforce a common section structure on repo skills",
    "scripts/check_skills.py fails a repo-owned skill that lacks When to use, Clarify, Steps, Gates or Done when, or whose description names no trigger phrase; the managed beads and gitnexus skills are exempt.",
    "Extend check_skills.py with the section check and an exemption list for managed skills; add cases to tests/test_check_skills.py; bring the four existing skills up to the structure.",
    "uv run pytest tests/test_check_skills.py -q -k sections && python3 scripts/check_skills.py",
    deps="a_move",
    ctx=DOCS_CTX,
)
L(
    "g_doc_cmds",
    "P10",
    1,
    "Extend the command-reference check to every doc",
    "scripts/check_doc_refs.py fails when README.md, AGENTS.md, llms.txt, docs/**/*.md or a repo skill names a make target or scripts/ path that does not exist, reusing the matchers in check_skills.py.",
    "Import MAKE_CALL, SCRIPT_PATH and makefile_targets from scripts/check_skills.py (no copy); skip ADR, CHANGELOG and FINAL_REPORT history; add tests/test_check_doc_refs.py; add a battery stage and a CI step.",
    "python3 scripts/check_doc_refs.py && uv run pytest tests/test_check_doc_refs.py -q",
    deps="a_move",
    ctx=DOCS_CTX + " check_skills.py already enforces this for skills only.",
)
L(
    "a_sync",
    "P10",
    1,
    "Derive the agent-facing files from the skills in one sync script",
    "scripts/sync_agent_files.py --write copies each repo skill into .claude/skills (copies, not symlinks, unless s_harness proves symlinks load), generates the request-router table and golden rules between markers in AGENTS.md, docs/guides/WORKFLOWS.md and .github/copilot-instructions.md, and writes an always-apply .cursor/rules/router.mdc if s_harness says Cursor needs one; --check fails on any drift.",
    "Write the script and tests/test_sync_agent_files.py; the router table has one row per skill (request class, trigger phrases, skill path, main gate) plus a catch-all row routing unclassified or multi-class requests to intake; teach tests/test_agent_instructions.py to accept generated sections in pointer files; add a battery stage and a CI step.",
    "python3 scripts/sync_agent_files.py --check && uv run pytest tests/test_sync_agent_files.py -q",
    deps="a_move s_harness",
    ctx=DOCS_CTX
    + " One generated table keeps AGENTS.md and the human workflow page from drifting apart.",
)
SKILL(
    "w_feature",
    1,
    "add-feature",
    "Write the add-a-feature skill",
    "a new capability inside an existing service",
    "run intake for anything beyond one endpoint, plan beads with plan-from-spec, write the failing test first, implement with the libs and the API conventions, update the OpenAPI snapshot and typed client, and run the gates.",
    "check_api_conventions",
    "t_template d_api",
)
SKILL(
    "w_bugfix",
    1,
    "fix-bug",
    "Write the fix-a-bug skill",
    "a defect report",
    "reproduce it as a failing regression test, find the root cause with the code-intelligence tools named in AGENTS.md, make the smallest fix at the responsible layer, and prove the regression test and the gates pass.",
    "failing regression test",
    "",
)
SKILL(
    "w_refactor",
    2,
    "refactor",
    "Write the behaviour-preserving refactor skill",
    "an improvement or cleanup that must not change behaviour",
    "pin behaviour with characterization tests, run impact analysis before editing a symbol, move duplicated logic into libs instead of copying it, and prove the tests and the duplication gate pass.",
    "jscpd",
    "g_dup",
)
SKILL(
    "w_perf",
    2,
    "fix-performance",
    "Write the performance-fix skill",
    "a slow endpoint, high memory or a budget breach",
    "measure first with make load-test PROFILE=canary and the dashboards, state the budget, change one thing, re-measure, and record the before and after numbers.",
    "make load-test",
    "r_load",
)
SKILL(
    "w_schema",
    1,
    "change-data-model",
    "Write the data-model change skill",
    "a new or changed table, column or index",
    "change the ORM model, write a reversible Alembic migration in the service schema, add a backfill when needed, test upgrade and downgrade, and keep queries paginated.",
    "downgrade",
    "g_features",
)
SKILL(
    "w_lib",
    1,
    "change-shared-lib",
    "Write the shared-library change skill",
    "code that two services need, or a change to a lib's public API",
    "move the code into the owning lib behind its public API, keep services free of copies, update the generated lib reference, and run the import contracts and the template canary.",
    "template-canary",
    "dg_libref g_canary",
)
SKILL(
    "w_agentflow",
    2,
    "add-agent-workflow",
    "Write the agent-workflow skill",
    "a new LLM-driven or multi-step workflow",
    "generate or reuse a service with the agent feature, declare steps with retries, timeouts, idempotency and budgets, test with the fake LLM, and add eval cases.",
    "LLM_MODE=fake",
    "h_agent_router h_fake_mode g_features",
)
SKILL(
    "w_ui",
    2,
    "add-ui-screen",
    "Write the UI-screen skill",
    "a new screen or component in ui-app",
    "use design-system components, call services only through the generated typed client, surface problem-details errors, and keep the accessibility and bundle-size checks green.",
    "make gen-api",
    "r_ui ui_err",
)
SKILL(
    "w_deps",
    2,
    "upgrade-dependency",
    "Write the dependency-upgrade skill",
    "adding or upgrading a Python, Node or image dependency",
    "check that no existing dependency or lib already covers the need, pin exact versions and image digests (ADR-0003), update the lockfiles, and run the audits and the full battery.",
    "uv lock",
    "",
)
SKILL(
    "w_infra",
    2,
    "change-infrastructure",
    "Write the platform-infrastructure change skill",
    "compose, Traefik, OpenBao, Prometheus, Grafana or Loki changes",
    "confirm the one-component-per-function rule, write an ADR for any new component, keep memory limits and healthchecks on every service, and validate with docker compose config and the rules tests.",
    "docker compose config",
    "g_register",
)
SKILL(
    "w_incident",
    2,
    "diagnose-failure",
    "Write the diagnose-a-failure skill",
    "a failing or degraded running stack",
    "start from the correlation id in the problem response, query Loki and the service dashboard, check readiness detail, reproduce with the fault drill when a dependency is involved, and file the fix as a bug bead.",
    "Loki",
    "dg_obs",
)
SKILL(
    "w_docs",
    2,
    "change-docs",
    "Write the documentation-change skill",
    "a documentation-only change or a decision record",
    "choose between ADR, RFC, spec and guide, edit only hand-written sections (never generated tables), and run the docs, link and command-reference checks.",
    "check_doc_refs",
    "g_doc_cmds",
)
SKILL(
    "w_release",
    3,
    "release",
    "Write the release skill",
    "cutting a release or deploying",
    "run the full battery, update the CHANGELOG, tag locally, and stop before any push or deploy, which the owner performs (human gate).",
    "human gate",
    "",
)
L(
    "a_agents",
    "P10",
    1,
    "Rewrite AGENTS.md as a short request router",
    "The hand-written part of AGENTS.md fits the line budget in the ADR and holds: what the repo is; the golden rules (classify the request, open the routed SKILL.md before acting, clarify once with recommended defaults, and when no human can answer proceed with the defaults and record them in the bead; reuse libs; generate services; track in beads; verify before closing; never push or deploy); the routing precedence (new service, then scaffold-new-work; touches libs/, then change-shared-lib; otherwise the narrowest skill; unclassified or multi-class, then intake); the generated router table; the core commands; and the doc links. Managed beads and GitNexus blocks are untouched.",
    "Restructure AGENTS.md around the generated table from sync_agent_files.py; move long reference prose into docs/guides; remove the hand-written duplicate of the beads intro and the unverified claim about which harnesses read AGENTS.md (AGENT_HARNESSES.md owns that); extend tests/test_agent_instructions.py with router cases (hand-written budget, every repo skill routed, every row resolves, catch-all present).",
    "! grep -n -E '"
    + SAMPLE_RE
    + "|MLflow' AGENTS.md && uv run pytest tests/test_agent_instructions.py -q -k router",
    deps="a_sync d_docs t_skill a_claude a_route_fixture w_feature w_bugfix w_refactor w_perf w_schema w_lib w_agentflow w_ui w_deps w_infra w_incident w_docs w_release",
    ctx=DOCS_CTX
    + " D1: AGENTS.md is 13790 bytes, still describes the sample services and MLflow, and its repo guide does not route requests; managed blocks are counted once by test_agent_instructions.py.",
)
L(
    "a_context",
    "P10",
    2,
    "Print the request router at session start",
    "scripts/agent_context.py, already wired into the Claude, Codex and Cursor session hooks, prints the router table and the clarify-once rule alongside ready beads and git status.",
    "Read the generated table from AGENTS.md between its markers; keep the output under 40 lines; extend tests/test_agent_context.py with a router case.",
    "uv run pytest tests/test_agent_context.py -q -k router",
    deps="a_agents",
    ctx=DOCS_CTX,
)
L(
    "a_claude",
    "P10",
    1,
    "Import AGENTS.md into CLAUDE.md",
    "CLAUDE.md imports AGENTS.md with an @AGENTS.md line, so Claude Code loads the golden rules and the router table instead of a sentence pointing at them.",
    "Add the import line (syntax as confirmed by s_harness); keep the file a pointer otherwise; add a claude_import case to tests/test_agent_instructions.py.",
    "grep -q '^@AGENTS.md' CLAUDE.md && uv run pytest tests/test_agent_instructions.py -q -k claude_import",
    deps="s_harness",
    ctx=DOCS_CTX
    + " Advisor review P10: Claude Code loads CLAUDE.md, not AGENTS.md; a pointer sentence is not followed reliably.",
    imp="If s_harness finds the import unsupported, generate the router section into CLAUDE.md through sync_agent_files.py instead and record the decision.",
)
L(
    "a_route_fixture",
    "P10",
    1,
    "Add a routing fixture of sample requests",
    "tests/fixtures/requests.tsv maps about 20 sample user requests (new service, feature, bug, refactor, slow endpoint, new column, shared helper, agent workflow, UI screen, dependency, infra, outage, docs, release, vague idea) to the expected skill, and a test proves the router's trigger phrases select that skill and that no two skills tie.",
    "Expose the deterministic matcher used for the router table in scripts/sync_agent_files.py; write the fixture and tests/test_routing_fixture.py; tighten skill descriptions until every row routes uniquely.",
    "uv run pytest tests/test_routing_fixture.py -q",
    deps="a_sync t_skill w_feature w_bugfix w_refactor w_perf w_schema w_lib w_agentflow w_ui w_deps w_infra w_incident w_docs w_release",
    ctx=DOCS_CTX
    + " Advisor review P10: 17 skills overlap (refactor, change-shared-lib, fix-performance, add-feature) without a precedence check.",
)
L(
    "e_adherence",
    "P10",
    2,
    "Measure harness adherence on canned requests",
    "docs/quality/adherence-eval.md records, for each locally installed harness, whether 3 to 5 canned requests in a scratch copy of the repo opened the expected SKILL.md and ran its gate, with transcript paths under ~/.agents/verification/adherence/<UTC>/ and a verdict.",
    "Write scripts/adherence_eval.sh that copies the working tree to $TMPDIR and runs each canned request non-interactively (pi -p, claude -p, codex exec where installed and already configured); grep each transcript for the skill path and gate command; record pass or fail per harness and request. It stays outside the battery.",
    "test -s docs/quality/adherence-eval.md && grep -q '^Verdict:' docs/quality/adherence-eval.md",
    deps="a_agents a_context a_claude a_sync",
    ctx=DOCS_CTX
    + " Advisor review P10: every other DoD is structural; this is the only evidence that agents actually follow the router.",
    imp="Uses already-configured credentials only (class X otherwise): a harness without configured credentials is recorded as not measured. Model calls cost time and tokens; cap at 5 requests per harness.",
    typ="spike",
)
L(
    "a_llms",
    "P10",
    2,
    "Rewrite llms.txt for the service-less scaffold",
    "llms.txt describes the libs, generator and infra, links the router, workflows page, tutorial and guides, and mentions no sample service or MLflow.",
    "Rewrite the summary and sections; keep every link resolvable.",
    "! grep -n -E '"
    + SAMPLE_RE
    + "|example service|MLflow' llms.txt && python3 scripts/verify_docs.py",
    deps="r_docs a_agents",
    ctx=DOCS_CTX + " llms.txt says the scaffold is proven by one example service with MLflow.",
)
GUIDE(
    "dg_tutorial",
    1,
    "docs/guides/TUTORIAL_FIRST_SERVICE.md",
    "Write the build-your-first-service tutorial",
    "A step-by-step tutorial takes a new user from checkout to a running generated service with a table, a paginated list, an idempotent create, a worker, an agent workflow, tests, logs and metrics, and a UI call.",
    [
        "Before you start",
        "Generate the service",
        "Add your data model",
        "Add the API",
        "Add background work",
        "Test it",
        "Run it",
        "Observe it",
        "Next steps",
    ],
    "g_features g_canary t_template f_idem",
)
L(
    "dg_tutorial_test",
    "P10",
    1,
    "Execute the tutorial's commands in the canary copy",
    "tests/test_tutorial.py extracts the tutorial's marked shell blocks and runs them in a temporary copy of the working tree, so a tutorial step that no longer works fails the battery.",
    "Mark runnable blocks with an HTML comment marker; reuse the working-tree copy helper from scripts/template_canary.sh; skip steps that need the live stack unless RUN_INTEGRATION is set.",
    "uv run pytest tests/test_tutorial.py -q",
    deps="dg_tutorial g_canary",
    ctx=DOCS_CTX,
)
GUIDE(
    "dg_api",
    1,
    "docs/guides/API_DESIGN.md",
    "Write the API design guide",
    "The guide explains the API conventions with examples: resources and routes, problem details, pagination, idempotency keys, validation, versioning, OpenAPI snapshots and typed clients.",
    [
        "Conventions",
        "Errors",
        "Lists",
        "Idempotency",
        "Validation",
        "Versioning",
        "Contracts and clients",
    ],
    "d_api t_conv_gate f_idem f_422_schema",
)
GUIDE(
    "dg_data",
    1,
    "docs/guides/MIGRATION.md",
    "Expand the data-model guide",
    "The guide covers models, per-service schemas, reversible migrations, backfills, zero-downtime changes, keyset pagination queries, TimescaleDB hypertables and testing migrations.",
    ["Models", "Migrations", "Backfills", "Zero-downtime changes", "Queries", "Testing"],
    "g_features h_agent_store",
)
GUIDE(
    "dg_errors",
    1,
    "docs/guides/ERROR_HANDLING.md",
    "Write the error-handling guide",
    "The guide explains the error taxonomy, the mapping to problem details, retries and timeouts, graceful degradation, and what every log line must and must not carry.",
    ["Error taxonomy", "Problem details", "Retries and timeouts", "Degradation", "Logging"],
    "f_handlers f_errstatus l_errlog",
)
GUIDE(
    "dg_obs",
    2,
    "docs/guides/OBSERVABILITY.md",
    "Write the observability guide",
    "The guide explains the metrics the libs emit, adding a metric without label-cardinality blowups, dashboards, alert rules and their tests, SLOs, and tracing a request through Loki by correlation id.",
    ["Metrics", "Adding a metric", "Dashboards", "Alerts", "Logs", "Correlation"],
    "o_pool o_consumer l_dropmetric o_dash o_rules_test",
    preds="o_alerts o_deliver o_slo",
)
GUIDE(
    "dg_perf",
    2,
    "docs/guides/PERFORMANCE_TUNING.md",
    "Write the performance tuning guide",
    "The guide explains pools, async rules, caching with single-flight, pagination, load profiles and budgets, memory limits and the soak test.",
    ["Pools", "Async", "Caching", "Lists", "Load tests", "Memory"],
    "p_cache_sf f_page r_load",
    preds="p_budget s_mem m_soak",
)
GUIDE(
    "dg_security",
    1,
    "docs/guides/SECURITY.md",
    "Write the application security guide",
    "The guide explains API-key auth, secrets through OpenBao, input validation, the SSRF guard for outbound calls, security headers, dependency audits and secret scanning.",
    ["Authentication", "Secrets", "Input validation", "Outbound calls", "Headers", "Supply chain"],
    "f_idem",
    ctx="Sources: docs/architecture/AGENT_SECURITY.md, ADR-0009, ADR-0011, libs/scaffold-agent/src/scaffold_agent/ssrf.py.",
)
GUIDE(
    "dg_agent",
    2,
    "docs/guides/AGENT_WORKFLOWS.md",
    "Write the agent workflow guide",
    "The guide explains building agentic features with scaffold-agent: workflows and steps, tools, budgets, approvals, the runs API and SSE, fake mode and evals.",
    ["Workflows", "Tools", "Budgets", "Approvals", "Runs API", "Testing and evals"],
    "h_agent_router h_agent_worker h_fake_mode g_features",
)
GUIDE(
    "dg_frontend",
    2,
    "docs/guides/FRONTEND.md",
    "Write the frontend guide",
    "The guide explains the ui-app shell, design-system components, typed clients, problem-details errors, accessibility checks and the bundle budget.",
    ["App shell", "Components", "Calling services", "Errors", "Accessibility", "Budgets"],
    "r_ui ui_err",
)
GUIDE(
    "dg_testing",
    1,
    "docs/guides/TESTING.md",
    "Expand the testing guide",
    "The guide covers the shared test kit, fakes versus integration tests, property tests, coverage floors, the template canary, load, soak and fault drills.",
    [
        "Test kit",
        "Unit tests",
        "Integration tests",
        "Coverage",
        "Template canary",
        "Load and resilience",
    ],
    "f_testkit g_canary t_cov_floor",
)
GUIDE(
    "dg_config",
    2,
    "docs/guides/CONFIGURATION.md",
    "Rewrite the configuration guide",
    "The guide covers declarative settings, environment variables, the OpenBao overlay, per-feature settings and how a missing value fails.",
    ["Declaring settings", "Environment", "Secrets", "Feature settings", "Failures"],
    "f_settings",
    ctx="Moves docs/CONFIGURATION.md (38 lines) under docs/guides.",
)
GUIDE(
    "dg_trouble",
    2,
    "docs/guides/TROUBLESHOOTING.md",
    "Expand the troubleshooting guide",
    "The guide lists the failures agents and users meet with the cause and fix for each: registration drift, canary failures, duplication findings, import contracts, problem schemas, readiness and memory limits.",
    ["Registration drift", "Template canary", "Duplication", "Import contracts", "Runtime"],
    "g_register g_canary g_dup",
)
L(
    "dg_libref",
    "P10",
    1,
    "Generate a public-API reference page per lib",
    "scripts/gen_libs_index.py writes docs/libs/<lib>.md from each lib's __all__ and docstrings, and --check fails when a page is stale, so agents look up the lib API instead of re-implementing it.",
    "Extend the existing generator (no new tool); include each public symbol's signature and first docstring line; link the pages from docs/LIBS_INDEX.md; add the --check to the battery.",
    "python3 scripts/gen_libs_index.py --check && test -f docs/libs/scaffold-service.md",
    deps="r_py",
    ctx=DOCS_CTX + " libs have no README or API page today.",
)
L(
    "dg_hub",
    "P10",
    1,
    "Reorganise the documentation hub by purpose",
    "docs/README.md groups every doc under Start here, Do a task, Reference and Understand, links the workflows page and tutorial first, and names the audience of each section.",
    "Rewrite docs/README.md; update docs/guides/GLOSSARY.md with the new terms (feature flag, canary, sync check, problem details, router).",
    "grep -q '^## Start here' docs/README.md && grep -q '^## Do a task' docs/README.md && grep -q 'WORKFLOWS.md' docs/README.md && python3 scripts/verify_docs.py",
    deps="a_sync dg_tutorial dg_api dg_data dg_errors dg_obs dg_perf dg_security dg_agent dg_frontend dg_testing dg_config dg_trouble dg_libref",
    ctx=DOCS_CTX,
)

# ---------------------------------------------------------------- superseded and deferred (v1 keys)
_GONE = "Superseded 2026-12-13 by the no-shipped-services revision (plan section 6b):"
SUPERSEDED.update(
    {
        "f_ex_mig": f"{_GONE} example-service is deleted (r_py) after its wiring is harvested (f_resources, f_worker, f_testkit).",
        "f_ml_mig": f"{_GONE} ml-service is deleted with MLflow (d_samples).",
        "f_snap": f"{_GONE} no committed service snapshots remain; the canary checks generated OpenAPI (g_canary, t_conv_gate).",
        "ui_runs": f"{_GONE} the Runs page is removed with workflow-service (r_ui).",
        "p_metrics_page": f"{_GONE} the endpoint belonged to example-service; the template ships the paged-list pattern (t_template).",
        "p_items_page": f"{_GONE} the endpoint belonged to example-service; the template ships the paged-list pattern (t_template).",
        "p_items_sf": f"{_GONE} example-service is deleted; single-flight lives in scaffold-cache (p_cache_sf).",
        "t_cov_example": f"{_GONE} example-service is deleted; generated services are held to 80 percent in the canary (t_cov_floor).",
        "t_cov_ml": f"{_GONE} ml-service is deleted (d_samples).",
        "s_trace": f"{_GONE} with no shipped services the ADR-0010 trigger cannot fire in the scaffold itself; o_trace is deferred with the trigger.",
    }
)
DEFERRED["o_trace"] = (
    "Trigger: a generated deployment with a request chain over 3 services (ADR-0010)."
)


# ---------------------------------------------------------------- validation
def validate() -> dict:
    keys = {e["key"] for e in EPICS}
    seen: set[str] = set()
    errors: list[str] = []
    for e in EPICS:
        if e["parent"] and e["parent"] not in seen:
            errors.append(f"epic {e['key']}: parent {e['parent']} not yet defined")
        seen.add(e["key"])
    leaf_keys = [lf["key"] for lf in LEAVES]
    defined: set[str] = set()
    for lf in LEAVES:
        if lf["key"] in defined or lf["key"] in keys:
            errors.append(f"duplicate key {lf['key']}")
        if lf["key"] in SUPERSEDED:
            errors.append(f"leaf {lf['key']}: both active and superseded")
        if lf["feat"] not in keys:
            errors.append(f"leaf {lf['key']}: unknown phase {lf['feat']}")
        for r in lf["deps"] + lf["preds"]:
            if r not in leaf_keys:
                errors.append(f"leaf {lf['key']}: unknown or superseded reference {r}")
        for fld in ("title", "what", "how", "dod"):
            if not lf[fld].strip():
                errors.append(f"leaf {lf['key']}: empty {fld}")
        if lf["dod"].startswith("<"):
            errors.append(f"leaf {lf['key']}: DoD is a placeholder")
        if " and " in lf["title"].lower():
            errors.append(f"leaf {lf['key']}: title contains 'and' (atomicity gate)")
        defined.add(lf["key"])
    for k in DEFERRED:
        if k not in defined:
            errors.append(f"deferred key {k} is not an active leaf")
    try:
        _topo_leaves()
    except ValueError as exc:
        errors.append(str(exc))
    for k in FE:
        if k not in {lf["feat"] for lf in LEAVES}:
            errors.append(f"phase {k} has no leaves")
    hard = sum(len(lf["deps"]) for lf in LEAVES)
    return dict(
        errors=errors,
        epics=len(EPICS),
        leaves=len(LEAVES),
        phases=len(FE),
        hard_edges=hard,
        superseded=len(SUPERSEDED),
        deferred=len(DEFERRED),
    )


def _topo_leaves() -> list[dict]:
    """Leaves ordered so every dependency and predecessor is created first."""
    by_key = {lf["key"]: lf for lf in LEAVES}
    order: list[dict] = []
    state: dict[str, int] = {}

    def visit(k: str, path: tuple[str, ...]) -> None:
        if state.get(k) == 2:
            return
        if state.get(k) == 1:
            raise ValueError(f"dependency cycle: {' -> '.join((*path, k))}")
        state[k] = 1
        for r in by_key[k]["deps"] + by_key[k]["preds"]:
            if r in by_key:
                visit(r, (*path, k))
        state[k] = 2
        order.append(by_key[k])

    for lf in LEAVES:
        visit(lf["key"], ())
    return order


def body(item: dict, kind: str, ids: dict, parent_key: str) -> str:
    def idl(keys):
        return ", ".join(ids.get(k, k) for k in keys) or "none"

    pri = f"P{item['pri']}"
    status = "deferred" if item.get("key") in DEFERRED else "open"
    tail = (
        f"Status: {status}\n"
        f"Activity Log:\n- 2026-12-13: created from {PLAN}.\n"
        f"- {DATE}: reconciled to the service-less revision (plan section 6b).\n"
        f'Decisions: none yet — append with `bd update <id> --append-notes "Decision: ..."`.\n'
    )
    if kind == "epic":
        return (
            f"Objective: {item['what']}\n"
            f"Description: Container bead for the {PROGRAM} program; closes when all children are closed.\n"
            f"Definition of Done: bd list --parent {{ID}} --status open,in_progress,blocked --json | python3 -c 'import sys,json;assert not json.load(sys.stdin)'\n"
            f"Context: {BASE_CTX}\n"
            f"Priority: {pri}\n"
            f"Dependencies (hard, bd edges): none (children carry edges); containment parent: {ids.get(parent_key, 'none')}\n"
            f"Predecessors (soft order): none\n"
            f"Impediments: none known\n" + tail
        )
    return (
        f"Objective: {item['what']}\n"
        f"Description: {item['how']}\n"
        f"Definition of Done: {item['dod']}\n"
        f"Context: {BASE_CTX} {item['ctx']}\n"
        f"Priority: {pri}\n"
        f"Dependencies (hard, bd edges): {idl(item['deps'])}; containment parent: {ids.get(parent_key, 'none')}\n"
        f"Predecessors (soft order): {idl(item['preds'])}\n"
        f"Impediments: {item['imp']}\n" + tail
    )


# ---------------------------------------------------------------- bd I/O
def _bd(*args: str) -> str:
    out = subprocess.run(["bd", *args], capture_output=True, text=True)
    if out.returncode != 0:
        raise RuntimeError(
            f"bd {' '.join(args[:2])} failed: {out.stderr.strip() or out.stdout.strip()}"
        )
    return out.stdout


def bd_create(title, typ, pri, parent, labels, desc, acceptance) -> str:
    cmd = [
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
    return _bd(*cmd).strip().splitlines()[-1].strip()


def _load_ids() -> tuple[dict, dict]:
    if not IDS_JSON.exists():
        return {}, {}
    try:
        saved = json.loads(IDS_JSON.read_text())
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"cannot read {IDS_JSON}: {exc}; resolve it by hand") from exc
    return saved["ids"], saved["meta"]


def reconcile() -> None:
    """Make bd match the spec; safe to rerun after a partial failure."""
    ids, meta = _load_ids()

    def dump() -> None:
        IDS_JSON.write_text(json.dumps({"ids": ids, "meta": meta}, indent=2) + "\n")

    for e in EPICS:
        labels = ",".join(x for x in (PROGRAM, "epic", e["label"]) if x)
        parent = ids.get(e["parent"]) if e["parent"] else None
        d = body(e, "epic", ids, e["parent"] or "")
        if e["key"] not in ids:
            ids[e["key"]] = bd_create(
                e["title"], "epic", e["pri"], parent, labels, d, "all children closed"
            )
            meta[e["key"]] = dict(
                type="epic",
                pri=e["pri"],
                title=e["title"],
                parent=e["parent"],
                deps=[],
                edges_added=[],
                state="active",
            )
            dump()
        bid = ids[e["key"]]
        _bd(
            "update",
            bid,
            "--title",
            e["title"],
            "--description",
            d.replace("{ID}", bid),
            "-p",
            str(e["pri"]),
        )
        meta[e["key"]].update(title=e["title"], pri=e["pri"], state="active")
        dump()
        print("epic", e["key"], bid, flush=True)
    for lf in _topo_leaves():
        key = lf["key"]
        labels = ",".join((PROGRAM, f"phase-{lf['feat'][1:]}"))
        parent = ids[lf["feat"]]
        if key not in ids:
            d = body(lf, "leaf", ids, lf["feat"])
            ids[key] = bd_create(lf["title"], lf["typ"], lf["pri"], parent, labels, d, lf["dod"])
            meta[key] = dict(
                type=lf["typ"],
                pri=lf["pri"],
                title=lf["title"],
                parent=lf["feat"],
                deps=lf["deps"],
                edges_added=[],
                state="active",
            )
            dump()
            print("created", key, ids[key], flush=True)
        else:
            d = body(lf, "leaf", ids, lf["feat"])
            _bd(
                "update",
                ids[key],
                "--title",
                lf["title"],
                "--description",
                d,
                "--acceptance",
                lf["dod"],
                "-p",
                str(lf["pri"]),
                "--parent",
                parent,
            )
            meta[key].update(
                type=lf["typ"], pri=lf["pri"], title=lf["title"], parent=lf["feat"], deps=lf["deps"]
            )
            dump()
            print("updated", key, ids[key], flush=True)
        bid = ids[key]
        for dep in [x for x in meta[key]["edges_added"] if x not in lf["deps"]]:
            _bd("dep", "remove", bid, ids[dep])
            meta[key]["edges_added"].remove(dep)
            dump()
        for dep in [x for x in lf["deps"] if x not in meta[key]["edges_added"]]:
            _bd("dep", "add", bid, ids[dep])
            meta[key]["edges_added"].append(dep)
            dump()
    for key, why in SUPERSEDED.items():
        if key not in ids or meta[key].get("state") == "superseded":
            continue
        for dep in list(meta[key]["edges_added"]):
            _bd("dep", "remove", ids[key], ids[dep])
            meta[key]["edges_added"].remove(dep)
            dump()
        _bd("close", ids[key], "--reason", why)
        meta[key]["state"] = "superseded"
        dump()
        print("superseded", key, ids[key], flush=True)
    for key, trigger in DEFERRED.items():
        if meta[key].get("state") == "deferred":
            continue
        _bd(
            "update",
            ids[key],
            "--status",
            "deferred",
            "--append-notes",
            f"Deferred {DATE}: {trigger}",
        )
        meta[key]["state"] = "deferred"
        dump()
        print("deferred", key, ids[key], flush=True)


def write_ledger() -> None:
    ids, meta = _load_ids()
    if not ids:
        raise SystemExit(f"{IDS_JSON} missing: run --reconcile first")
    rows = [
        "# Beads ledger: quality-uplift",
        "",
        f"Generated from `{IDS_JSON.name}` by `{Path(__file__).name} --ledger`. Plan: `{PLAN}`.",
        f"Root epic: `{ids['ROOT']}`. Live status: `bd show <id>`; 'Plan state' is the spec's intent.",
        "",
        "| Key | Bead ID | Type | P | Parent | Plan state | Title | Hard deps |",
        "| --- | ------- | ---- | - | ------ | ---------- | ----- | --------- |",
    ]
    for key, m in meta.items():
        deps = ", ".join(ids[d] for d in m.get("edges_added", [])) or "none"
        parent = ids.get(m["parent"], "none") if m["parent"] else "none"
        rows.append(
            f"| {key} | {ids[key]} | {m['type']} | P{m['pri']} | {parent} | {m.get('state', 'active')} | {m['title']} | {deps} |"
        )
    LEDGER.write_text("\n".join(rows) + "\n")
    print(f"ledger: {LEDGER} ({len(meta)} rows)")


if __name__ == "__main__":
    if "--ledger" in sys.argv:
        write_ledger()
        sys.exit(0)
    v = validate()
    print(
        json.dumps(
            {k: v[k] for k in ("epics", "leaves", "phases", "hard_edges", "superseded", "deferred")}
        )
    )
    if v["errors"]:
        print("\n".join(v["errors"]))
        sys.exit(1)
    if "--reconcile" in sys.argv:
        reconcile()
        write_ledger()
