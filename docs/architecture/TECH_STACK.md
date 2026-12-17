# Tech stack

The stack is **fixed**. One component per function. No substitutions without an
accepted ADR (see [docs/adr/](../adr/)).

| Function                              | Component                                    | Why this one                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| API framework                         | **FastAPI**                                  | Async-first, automatic OpenAPI schema, Pydantic validation. Every API is OpenAPI-compliant for free.                                                                                                                                                                                                                                                         |
| ORM + migrations                      | **SQLAlchemy + Alembic**                     | SQLAlchemy is the mature async-capable ORM; Alembic governs schema as versioned, reviewable migrations. No raw DDL outside migrations.                                                                                                                                                                                                                       |
| Database                              | **PostgreSQL + TimescaleDB**                 | PostgreSQL for relational correctness; the TimescaleDB extension adds hypertables for time-series writes/reads (metrics, event history) without a second database.                                                                                                                                                                                           |
| Cache                                 | **Redis**                                    | Single cache for hot reads, rate/state, and short-lived computed results. Pooled client, explicit TTLs.                                                                                                                                                                                                                                                      |
| Queue (event ingestion + consumption) | **NATS JetStream**                           | Durable streams for event ingestion and at-least-once consumption. One stream per bounded context.                                                                                                                                                                                                                                                           |
| Ingress + egress                      | **Traefik**                                  | Single reverse proxy / gateway. All north-south traffic terminates here; services stay internal.                                                                                                                                                                                                                                                             |
| Secrets                               | **OpenBao**                                  | Single secrets store. Secrets are read at startup from OpenBao, never baked into images or committed.                                                                                                                                                                                                                                                        |
| Async logging                         | **Grafana Loki + Grafana**                   | Applications log asynchronously to Loki (non-blocking); Grafana is the single query/visualization surface.                                                                                                                                                                                                                                                   |
| Metrics                               | **Prometheus + Grafana**                     | Each generated service exposes `/metrics` via `libs/scaffold-service` (request count by route/status, latency histogram, build info); Prometheus scrapes it over the compose network (file_sd targets derived by `scripts/sync_services.py`); Grafana queries it through the provisioned `prometheus` datasource. Same single visualization surface as logs. |
| UI                                    | **React + TypeScript + Vite + Tailwind CSS** | Type-safe component model, fast dev server/build, utility-first styling driven by design tokens.                                                                                                                                                                                                                                                             |
| Task ledger                           | **beads CLI (`bd`)**                         | Project management, task tracking, decisions and progress. The `.beads/` ledger is committed to the repo.                                                                                                                                                                                                                                                    |

## One component per function

There is exactly **one** database, **one** cache, **one** queue, **one** gateway,
**one** secrets store, and **one** logging stack. A service never introduces a
second component of the same function (e.g. no second Redis, no second message
broker, no file-based logging sidecar). If a new function is genuinely needed, it
is added here with an ADR.

## Deployment shape

- Every service is **Dockerised**.
- Orchestration is **Docker Compose only** (`docker-compose.yml` at the repo root).
  No Kubernetes, no Helm.
- Local setup must be bring-up-able by one person: `make up` → healthy stack.

## Tooling

| Concern           | Python                           | Frontend                                |
| ----------------- | -------------------------------- | --------------------------------------- |
| Package/workspace | uv workspaces (`pyproject.toml`) | pnpm workspaces (`pnpm-workspace.yaml`) |
| Linter            | ruff (`[tool.ruff]`)             | ESLint (`eslint.config.mjs`)            |
| Formatter         | ruff format                      | Prettier (`.prettierrc.json`)           |
| Types             | mypy (configured)                | TypeScript (`tsconfig.base.json`)       |
| Tests             | pytest                           | per-package (Vitest)                    |

## Vendor documentation

Official documentation for each runtime component (merged from the former tools page, scaffold-ogp.10.1.3).

| Function         | Component                    | Docs                                                  |
| ---------------- | ---------------------------- | ----------------------------------------------------- |
| API              | FastAPI                      | [fastapi.tiangolo.com](https://fastapi.tiangolo.com/) |
| ORM + migrations | SQLAlchemy + Alembic         | [sqlalchemy.org](https://www.sqlalchemy.org/)         |
| Database         | PostgreSQL + TimescaleDB     | [timescale.com](https://www.timescale.com/)           |
| Cache            | Redis                        | [redis.io](https://redis.io/)                         |
| Queue            | NATS JetStream               | [docs.nats.io](https://docs.nats.io/)                 |
| Gateway          | Traefik                      | [traefik.io](https://traefik.io/)                     |
| Secrets          | OpenBao                      | [openbao.org](https://openbao.org/)                   |
| Logging          | Grafana Loki + Grafana       | [grafana.com](https://grafana.com/)                   |
| UI               | React + TS + Vite + Tailwind | [react.dev](https://react.dev/)                       |

Task runner: run `make help` for the current targets; `Makefile` is the source of truth.

See [REFERENCES.md](../../REFERENCES.md) for the full list of projects and standards.
