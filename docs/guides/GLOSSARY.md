# Glossary

- **ADR** — Architecture Decision Record. A captured architectural decision
  (context, options, decision, status). See [docs/adr/](../adr/ADR.md).
- **Bead** — a single task in the beads ledger (`bd`). Atomic, <5 minutes,
  carries DoD/Objective/Description/Context/Priority/Dependencies/Status/etc.
- **Cache-aside** — a read pattern: check the cache, on miss read the source of
  truth and populate the cache (used by the items list).
- **Hypertable** — a TimescaleDB table optimized for time-series (the
  `metric_sample` table).
- **JetStream** — NATS's durable streaming layer; the event queue here.
- **Ledger** — the beads database (`.beads/`), the source of truth for tasks.
- **Lib** — a shared Python helper package in `libs/` (no deployment, no IO at
  import).
- **OpenBao** — the secrets store (a fork of Vault); dev mode locally.
- **Pyfunc** — an MLflow flavor for custom Python models (how ml-service
  registers its skeleton model).
- **Service** — a deployable unit in `services/` (own pyproject, Dockerfile,
  tests).
- **Scaffold** — this repository: a proven shape to spawn future services from.
- **Stack (fixed)** — the one-component-per-function set: FastAPI, SQLAlchemy +
  Alembic, PostgreSQL + TimescaleDB, Redis, NATS JetStream, Traefik, OpenBao,
  Loki + Grafana, MLflow, React + TS + Vite + Tailwind, beads.
- **Traefik** — the ingress/egress gateway; all north-south traffic.
- **uv** — the Python workspace/packaging tool.
