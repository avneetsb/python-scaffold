# Glossary

- **RFC** — Request for Comments. A proposal for an architectural or interface decision,
  reviewed before it is accepted. See [docs/rfc/](../rfc/RFC.md).
- **Cache-aside** — a read pattern: check the cache, on miss read the source of
  truth and populate the cache.
- **Canary** — the rendered all-features throwaway service (`canary-svc`) that
  gates the templates and the load profile end to end; `scripts/template_canary.sh`
  and `tests/load/locustfile_canary.py` both target it.
- **Feature flag** — a `make new-service features=...` selector: each declared
  fragment (db, cache, queue, worker, agent) renders its own files and compose
  additions into the generated service; undeclared features leave no code behind.
- **Hypertable** — a TimescaleDB table optimized for time-series writes/reads.
- **JetStream** — NATS's durable streaming layer; the event queue here.
- **Lib** — a shared Python helper package in `libs/` (no deployment, no IO at
  import).
- **Problem details** — the RFC 9457 JSON error body (`type`, `title`, `status`,
  `detail`) every failure answers with, produced by the platform error handlers.
- **Router** — Traefik's label-driven HTTP router (north-south ingress).
- **OpenBao** — the secrets store (a fork of Vault); dev mode locally.
- **Service** — a deployable unit in `services/`, produced by `make new-service`
  (own pyproject, compose.yml, tests).
- **Scaffold** — this repository: a proven shape to spawn future services from.
- **Stack (fixed)** — the one-component-per-function set: FastAPI, SQLAlchemy +
  Alembic, PostgreSQL + TimescaleDB, Redis, NATS JetStream, Traefik, OpenBao,
  Loki + Grafana, React + TS + Vite + Tailwind.
- **Sync check** — the `scripts/sync_services.py` gate, which keeps service registrations in
  agreement with the repository; drift fails the battery.
- **Traefik** — the ingress/egress gateway; all north-south traffic.
- **uv** — the Python workspace/packaging tool.
