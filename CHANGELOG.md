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

- Workflow run path works end to end: runs start, steps dispatch and announce their dependents,
  approval gates a step and approving or rejecting resumes it, and live SSE follows the worker
  (`LLM_MODE=fake` for local runs, the input URL reaches the fetch step).
- `make load-test PROFILE=workflow`: Locust profile for the run API, with a shared latency
  reporter writing `report.json` and `summary.md` (`docs/PERFORMANCE.md`).
- `make eval-live`: runs the eval cases against a live model via `LLM_LIVE=1`.
- Nightly browser smoke through Traefik (`.github/workflows/nightly.yml`, `e2e` job).
- `libs/scaffold-agent`: shared research-and-summarize workflow and prompt, used by services.
- Licence gate with reviewed exceptions (`licenses/exceptions.txt`).

### Changed

- Storybook build moved to the nightly workflow and `--full` battery (per-push CI keeps the fast tier).
- `make check` is the fast tier (lint, types, unit tests) and completes in about 10 seconds.
- Removed unused documents (AUTHORS, CITATION, CODE_OF_CONDUCT, GENERAL_TEMPLATE, the wiki pages)
  and merged USER_GUIDE into USAGE and TOOLS_AND_TECH_STACK into architecture/TECH_STACK.
- Docs rewritten for the service-less scaffold (scaffold-7xi.9.12): README, AGENTS.md, ROADMAP,
  the architecture docs, guides, specs and measured baselines now describe libs + generator +
  infra; the sample services remain only in ADRs, this changelog and FINAL_REPORT. The dogfood
  spec was removed with the services; `docs/LIBS_INDEX.md` regenerated; the docs gate no longer
  scans generated Playwright `test-results`.

### Fixed

- A permanent step failure (for example an SSRF-refused URL) is not retried; the run fails at once.
- A rejected approval fails its run instead of leaving it waiting.
- The NATS bus adapter delivers message bytes to subscribers; the run stream subscribes to the
  server's named events.
- Creating a run starts its root steps; the worker runs with `LLM_MODE=fake` in the local stack.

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
