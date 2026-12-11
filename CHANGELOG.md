# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
