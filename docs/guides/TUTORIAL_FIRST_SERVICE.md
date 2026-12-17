# Build your first service

A step-by-step path from a clean checkout to a running generated service: a
table, a keyset-paginated list, an idempotent create, a background worker, an
agent workflow, tests, logs and metrics — with a typed client the frontend
can call. Every command below exists in this repository; the
`scripts/check_doc_refs.py` gate fails the battery if a document ever names
one that does not.

## Before you start

Install the prerequisites with docs/guides/INSTALLATION.md: Docker with
Compose, uv, and Node 22 with pnpm. From a clean checkout, sync both
workspaces:

<!-- tutorial: run -->

```bash
uv sync
pnpm install
```

The scaffold ships no services — everything under `services/` is generated
from `templates/service`, and work stays tracked in beads (`bd ready`).

## Generate the service

Generate the service with the feature fragments you need:

<!-- tutorial: run -->

```bash
make new-service name=shop-api features=db,cache,queue,worker,agent
```

The generator renders the template, registers the workspace package and
writes the tests. The features pick what you get: `db` (pooled
Postgres/TimescaleDB engine and Alembic wiring), `cache` (pooled Redis
client), `queue` (NATS JetStream events), `worker` (the worker loop) and
`agent` (the runs/steps/events state machine). Confirm the result is green
before building on it:

<!-- tutorial: deliberately unmarked — make check IS the battery fast tier; nesting it inside this test would double the wall-clock. -->

```bash
make check
```

## Add your data model

The generated API keeps its items in a process-local store so the
conventions stay visible; a real service swaps that for tables. Define
SQLAlchemy models in the service package (`services/shop-api/src/shop_api/`)
against the shared Base the `db` feature wires, then render the schema change
with Alembic:

<!-- tutorial: stack -->

```bash
cd services/shop-api
uv run alembic revision --autogenerate -m "add products table"
```

Read the generated revision and write the matching `downgrade`, then apply it
with `uv run alembic upgrade head` against your `DATABASE_URL`, or set
`PRE_START` in the service compose environment so migrations run before the
container starts. docs/guides/MIGRATION.md owns the full procedure; the
change-data-model skill routes the agent workflow.

## Add the API

`services/shop-api/src/shop_api/api.py` already demonstrates both required
conventions from ADR-0017: a keyset-paginated list built on `Page`,
`limit_param` and the cursor helpers from `scaffold_service.pagination`, and a
create guarded by `Idempotency-Key` through `scaffold_service.idempotency`.
Add your resources in that same shape — bounded `limit`,
`application/problem+json` errors, idempotent retries — reusing the libs
rather than copying them; docs/LIBS_INDEX.md lists every public helper.

Refresh the contract artifacts in the same commit as the routes:

<!-- tutorial: run -->

```bash
uv run python scripts/openapi_snapshot.py --write
make gen-api
```

`make gen-api` regenerates the typed client the frontend imports; never
hand-write request or response shapes. Commit the snapshot and the client
with your routes — `make gen-api-check` then regenerates and fails on any
difference, making it the drift gate for the committed tree. The error
taxonomy lives in docs/guides/ERROR_HANDLING.md.

## Add background work

With the `worker` and `agent` features the service produces and consumes
JetStream events: `worker.py` runs one handler loop on `scaffold_queue`, and
the agent feature ships baseline migrations for runs, steps and events plus an
`agent_runtime.py` you extend with your workflow. Declare steps with the
`libs/scaffold-agent` step API — each step carries retries, a timeout and an
idempotency key — and see docs/architecture/AGENTIC_ARCHITECTURE.md for the
invariants. The worker's compose additions render with the feature.

## Test it

The generator writes the service tests: `test_api.py`, `test_list.py`,
`test_errors.py`, `test_openapi_snapshot.py`, plus wiring tests per feature.
Unit tests run on fakes everywhere:

<!-- tutorial: deliberately unmarked — uv run pytest IS the battery suite; the canary already proves generated-service tests. -->

```bash
uv run pytest
```

Integration tests against the live stack are opt-in:
`RUN_INTEGRATION=1 uv run pytest`. Write the failing test for a new endpoint
first — it pins the contract. docs/guides/TESTING.md owns the strategy, and
`make verify` runs the full offline battery when you want every repo gate.

## Run it

Bring the stack up and confirm health:

<!-- tutorial: stack -->

```bash
make up
make ps
```

Migrations apply on container start when `PRE_START` is set, or run them from
the host. The frontend calls services same-origin through Traefik with
relative URLs, so regenerate the typed client (`make gen-api`) after any API
change and `frontend/ui-app` stays in step. docs/guides/TROUBLESHOOTING.md
covers common install and runtime failures.

## Observe it

`make metrics` prints the Prometheus and Grafana URLs for the running stack.
Services expose saturation metrics and the `/health/live` and `/health/ready`
probes, and every response carries the correlation id that ties Loki logs to
the request. docs/guides/OBSERVABILITY.md is the catalogue: metrics,
dashboards, alert rules and tracing conventions.

## Next steps

- docs/guides/DEVELOPMENT.md — the daily loop and the quality gates.
- docs/guides/ADDING_NEW_FEATURES.md — the beads-tracked feature workflow.
- docs/LIBS_INDEX.md and docs/libs/ — reuse before you write.
- AGENTS.md and .agents/skills/ — the router that sends every follow-up
  change to the right skill.
