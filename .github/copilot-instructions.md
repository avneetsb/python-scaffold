# GitHub Copilot instructions — python-scaffold

Domain-agnostic microservice platform scaffold: a Python monorepo (uv
workspace) plus a pnpm frontend workspace, proven end to end by one example
service. Local-only via Docker Compose; no authentication.

## Commands

- Python: `uv sync`; `uv run pytest -q`; `ruff check .`; `ruff format .`
- Frontend: `pnpm install`; `pnpm --filter @scaffold/ui-app build`;
  `pnpm --filter @scaffold/design-system build`; `pnpm lint`
- Stack: `make up` (Docker Compose), `make ps` (health)

## Layout

- `libs/` — shared Python helper libraries (core/config/db/cache/queue/logging/http).
- `services/` — `example-service` (FastAPI + Postgres/TimescaleDB + Redis +
  NATS JetStream + Loki) and `ml-service` (training/inference skeleton + MLflow).
- `frontend/` — `design-system` (React+TS library + Storybook) and `ui-app`
  (React+Vite+Tailwind SPA).
- `infra/` — Docker Compose stack config; `docs/` — documentation suite;
  `.beads/` — the task ledger.

## Conventions

- One component per function (one DB, cache, queue, gateway, secrets store,
  logging stack); never a second of any.
- Shared code lives in `libs/`; services never duplicate helper logic.
- Connection pooling is explicit and configured, never implicit.
- All DB access via ORM + Alembic migrations (governed schema).
- Track work in beads (`bd`), not markdown TODO lists.
