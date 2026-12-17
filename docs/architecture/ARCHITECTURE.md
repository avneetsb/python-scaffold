# Architecture

This scaffold proves one pattern end to end so every future service is generated
from a working shape: `make new-service` renders a complete microservice from
`templates/service`, `libs/` carries the shared pattern stack, and the compose
stack carries the infrastructure. The pattern is the point.

## System overview

```text
                         ┌──────────────────────────────────────────────┐
                         │                  Traefik                      │
                         │        (single ingress / egress gateway)      │
                         └───────┬───────────────┬──────────────┬───────┘
                                 │               │              │
                                 ▼               ▼              ▼
                        ┌────────────────┐  ┌──────────┐  ┌──────────────┐
                        │ generated      │  │ ui-app   │  │ Grafana      │
                        │ service(s)     │  │ (React/  │  │ (dashboards  │
                        │ (FastAPI, from │  │  Vite)   │  │  + Loki UI)  │
                        │ the generator) │  └──────────┘  └──────────────┘
                        └─┬──┬──┬──┬────┘        uses
                          │  │  │  │          design-system
   ┌────────────┐         │  │  │  └────────────────► NATS JetStream ──► workers
   │  OpenBao   │◄────────┘  │  └──────────────────────(at-least-once delivery)
   │ (secrets)  │  secrets   └─────────────────────────► Redis (cache)
   └────────────┘  at startup
                      every service ── async, non-blocking ──► Loki
                      services ─────────────────────────────► PostgreSQL + TimescaleDB
                                                               (SQLAlchemy ORM, Alembic migrations)
```

## Request / event flow

1. **Ingress.** All north-south traffic enters through **Traefik**, which routes
   to the internal services. Services are not exposed directly.
2. **API.** Each generated service (FastAPI) exposes an endpoint for every
   functionality. The OpenAPI schema is generated automatically and served.
3. **Database.** Persistence goes through **SQLAlchemy ORM**; the schema is
   governed by **Alembic migrations**. No raw DDL outside migrations. Time-series
   data uses TimescaleDB hypertables.
4. **Cache.** Hot reads and short-lived state go through a **pooled Redis**
   client with explicit TTLs.
5. **Events.** State-change events are **published to NATS JetStream**; consumers
   process them with at-least-once delivery. Ingestion and consumption are both
   queue-backed, never synchronous side effects in the request path.
6. **Logging.** Applications emit logs **asynchronously to Loki** (non-blocking
   handler); Grafana is the single surface for querying and dashboards.
7. **Secrets.** Services read configuration and secrets from **OpenBao** at
   startup. No secrets in images, env files committed, or code.

## Architecture rules (enforced)

1. **One component per function.** One database, one cache, one queue, one
   gateway, one secrets store, one logging stack. Never a second of any.
2. **Docs before code.** Structure, stack, and rules are written as docs first
   (this folder); implementation follows them.
3. **Shared code lives in `libs/`.** Common features are reusable helper
   libraries. Services never duplicate helper logic; a second copy of similar
   logic is a defect.
4. **Connection pooling is enforced** for Redis, the database, HTTP, logging,
   async operations, writes, and queues. Pool sizes are configured, not implicit.
5. **Governed schema.** All database interaction is via ORM + migrations.
6. **Async logging.** Logging must not block the request path (Loki handler).
7. **Event-driven side effects.** Writes that fan out go through the queue.
8. **Every API is OpenAPI-compliant.**
9. **Docker Compose only.** Every service is Dockerised; the stack comes up with
   one command. No Kubernetes, no Helm.
10. **Graceful error handling + edge cases.** Every task has logging, edge-case
    handling, graceful errors, and a performance/accuracy review.
11. **Steps are idempotent.** Delivery is at least once, so a step that already
    succeeded is acknowledged without running again. Enforced in
    `libs/scaffold-agent/src/scaffold_agent/dispatch.py` (ADR-0008).
12. **Every request and log line carries a correlation id.** The id is propagated
    through the request and the logs so one run can be traced end to end. Enforced
    in `libs/scaffold-service` (`correlation.py`) (ADR-0010).
13. **Run budgets stop work before the next step.** Steps, tokens, cost and
    wall-clock are checked before each step is claimed. Enforced in
    `libs/scaffold-agent/src/scaffold_agent/budget.py` (ADR-0007).
14. **Services never import each other.** Shared code goes through `libs/`. Enforced
    mechanically by the import-linter contracts in `pyproject.toml`
    (`[tool.importlinter]`, run by `make check` and the battery).
15. **Services are stateless.** Durable state lives in Postgres, Redis or NATS, not
    in process memory, so any replica can serve any request. Enforced by review and
    by the two-replica scale proof (`make load-test`); no static check yet.
16. **Auth and deployment stay single-user and single-host.** A single API key guards
    domain routes (`libs/scaffold-auth`) and the production profile runs on one host
    behind Traefik TLS (ADR-0011). Multi-tenant auth and multi-host deployment are out
    of scope.
17. **Services come only from the generator.** A service is rendered by
    `scripts/new_service.py` (`make new-service`), never hand-written, and every
    registration it needs (import-linter roots, coverage baseline entries,
    Prometheus targets, frontend client) is derived by
    `scripts/sync_services.py --check`; the rendered tree passes the whole gate
    chain under `make template-canary`.
18. **Errors are problem details.** Every declared 4xx/5xx response is
    `application/problem+json` (RFC 9457) with `type`, `title`, `status`,
    `detail` and `instance` (ADR-0017). Enforced by
    `scripts/check_api_conventions.py` over every `services/*/openapi.json`.
19. **Lists are bounded and paginated.** Every list endpoint declares a `limit`
    query parameter (default 50, maximum 200) and returns a keyset page; the
    implementation is `libs/scaffold-service/src/scaffold_service/pagination.py`.
    Enforced by `scripts/check_api_conventions.py` on the OpenAPI snapshots.
20. **Every compose service carries a measured memory limit.**
    `deployment.resources.limits.memory` is set per service class from the
    measurements in `docs/perf/memory-baseline.md`, and long-lived collections
    stay bounded per `docs/perf/bounded-memory-audit.md`; an unbounded service or
    a guessed limit is a defect. Enforced by
    `tests/test_compose_memory_limits.py`.

## Performance posture

- **Database:** tuned buffers for high read and write throughput; TimescaleDB
  hypertables + compression for time-series; pooled async engine.
- **Cache:** Redis for hot reads; explicit TTLs; pooled client.
- **Queue:** JetStream for durable ingestion; bounded consumer worker pools.
- **Logging:** async, batched ship to Loki; never on the hot path.

## Boundaries

- **In scope:** the scaffold, infra, shared libs, the service generator
  (templates + `make new-service`), UI + design system, beads ledger, agent configs, docs suite,
  quality gates, final report, agentic workflow runtime (runs/steps/events,
  LLM client, tools), single-user API-key auth, and single-host web
  deployment (Compose prod profile + Traefik TLS) per ADR-0011.
- **Out of scope:** multi-tenant authentication/authorization,
  Kubernetes/Helm, real models or datasets, deployment beyond single-host
  Docker Compose, non-open-source tools.
