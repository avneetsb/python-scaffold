# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Agentic runtime: append-only run event log, budget guard, idempotent step dispatch with a DLQ,
  and an SSE run stream with Last-Event-ID replay (documented in
  `docs/architecture/AGENTIC_ARCHITECTURE.md`).
- `libs/scaffold-auth`: single-user API-key bearer dependency (hashed keys, constant-time check,
  rotation runbook in `docs/guides/API_KEY_ROTATION.md`).
- Production profile: `docker-compose.prod.yml` with TLS (ACME), read-only hardened containers,
  restart policies and limits; `scripts/deploy.sh` (dry run; real run gated on H1).
- Typed UI clients generated from the OpenAPI snapshots (`make gen-api`), with a stale-client gate.
- Docs: generated API reference (`scripts/gen_api_docs.py`), docs audit (`docs/DOCS_AUDIT.md`),
  idea-to-product runbook, and a spec template with a checker.

### Changed

- Storybook build moved to the nightly workflow and `--full` battery (per-push CI keeps the fast tier).
- `make check` is the fast tier (lint, types, unit tests) and completes in about 10 seconds.
- Removed unused documents (AUTHORS, CITATION, CODE_OF_CONDUCT, GENERAL_TEMPLATE, the wiki pages)
  and merged USER_GUIDE into USAGE and TOOLS_AND_TECH_STACK into architecture/TECH_STACK.

## [0.1.0] - 2026-12-11

### Added

- Domain-agnostic microservice platform scaffold, proven end to end by one
  example service.
- Shared Python helper libraries (`libs/`): core, config (OpenBao), db
  (pooled SQLAlchemy + Alembic base), cache (pooled Redis), queue (NATS
  JetStream), logging (async Loki handler), http (pooled httpx).
- `example-service`: FastAPI microservice proving API + PostgreSQL/TimescaleDB
  - Redis + NATS JetStream + Loki logging, with Alembic migrations and tests.
- `ml-service`: training/inference skeleton wired to MLflow (no real models or
  datasets).
- `frontend/design-system`: React + TypeScript component library with tokens,
  primitives, a 209-component catalog, and Storybook docs.
- `frontend/ui-app`: React + Vite + Tailwind SPA consuming the design system.
- Docker Compose stack: Traefik, OpenBao, Grafana Loki + Grafana, MLflow,
  PostgreSQL/TimescaleDB, Redis, NATS JetStream.
- Enforced documentation suite (`docs/`) and beads task ledger (`.beads/`).
- Agent lifecycle configuration for pi, codex, claude, antigravity, copilot.

[Unreleased]: https://github.com/avbindra/python-scaffold/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/avbindra/python-scaffold/releases/tag/v0.1.0
