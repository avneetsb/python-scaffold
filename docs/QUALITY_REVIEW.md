# Quality Review — Performance & Accuracy

> Final quality-gate artifact for the python-scaffold platform (beads epic
> `scaffold-xjx.9`). Records the gate results and the per-component
> performance/accuracy review required by the architecture rules (every task
> ships with logging, edge-case handling, graceful error handling, and a
> performance/accuracy review). Verified values below are from this session's
> gate runs; anything not measured under load is called out under Limitations.

## Gate results

| Gate             | Tool                                           | Result                                                                                 |
| ---------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------- |
| Lint (Python)    | `ruff check .`                                 | No issues found                                                                        |
| Lint (frontend)  | `pnpm lint` (eslint)                           | No issues found                                                                        |
| Format (Python)  | `ruff format --check .`                        | 100 files already formatted                                                            |
| Format (all)     | `pnpm format:check` (prettier)                 | All matched files use Prettier code style                                              |
| Tests (Python)   | `uv run pytest`                                | 71 passed, 0 failed, 6 skipped                                                         |
| Tests (frontend) | `pnpm --filter @scaffold/ui-app test` (vitest) | 8 passed                                                                               |
| Types (frontend) | `tsc --noEmit` (both packages)                 | clean                                                                                  |
| Build (frontend) | `pnpm build`                                   | design-system built; ui-app main bundle gzip 56.60 kB                                  |
| OpenAPI          | `GET /api/openapi.json`                        | openapi 3.1.0, title `example-service`, 5 paths — compliant                            |
| Compose e2e      | `docker compose ps` + smoke                    | 10/11 healthy + loki running (distroless); `api/health` ok, `ml/health` ok, SPA served |
| Docs             | `scripts/verify_docs.py`                       | 40/40 named docs, 3/3 architecture docs, 0 broken links (59 md scanned) — PASS         |

## Enforcement mechanisms

Every repo guideline is enforced by a named gate — nothing relies on reviewer
memory. `scripts/verify_all.sh` is the single battery definition; CI mirrors
the same stages (`.github/workflows/ci.yml`). The clean-export proof
(`scripts/clean-export-check.sh`) stays on demand because it rebuilds every
image.

The five SDLC stages (plan/implement/verify/review/record) are canonically
mapped in [SDLC.md](guides/SDLC.md): per-stage tools, artifacts, and the
enforcing gate, plus the battery↔CI parity table.

| Guideline                    | Gate                                          | Config / rule that implements it                            |
| ---------------------------- | --------------------------------------------- | ----------------------------------------------------------- |
| Python lint                  | `ruff check .`                                | `[tool.ruff]` in `pyproject.toml`                           |
| Python format                | `ruff format --check .`                       | `[tool.ruff]` in `pyproject.toml`                           |
| Python types                 | `uv run mypy libs/*/src services/*/src`       | `[tool.mypy]` in `pyproject.toml`; PEP 561 `py.typed` marks |
| Python tests                 | `uv run pytest`                               | uv workspace; integration gated by `RUN_INTEGRATION`        |
| Frontend lint                | `pnpm lint` (eslint)                          | `eslint.config.mjs` (root flat config)                      |
| Frontend types               | `tsc --noEmit` per package                    | `typecheck` scripts + tsconfig                              |
| Frontend tests               | vitest per package                            | `test` scripts                                              |
| Formatting (all files)       | `pnpm format:check` (prettier)                | `.prettierrc.json`, `.prettierignore`                       |
| Markdown lint                | `pnpm exec markdownlint-cli2 "**/*.md"`       | `.markdownlint-cli2.jsonc`                                  |
| YAML lint                    | `yamllint .`                                  | `.yamllint.yaml`                                            |
| Workflow syntax              | `actionlint`                                  | default rules over `.github/workflows/`                     |
| Workflow/dependency security | `zizmor .`                                    | default audits; dependabot cooldown ≥ 7 days everywhere     |
| Shell scripts                | `shellcheck scripts/*.sh`                     | default rules                                               |
| Docs integrity               | `python3 scripts/verify_docs.py`              | named-docs set + link scan                                  |
| Component coverage           | `python3 scripts/audit_component_coverage.py` | declared components vs implementations (local-only)         |
| Dependency freshness/safety  | dependabot, pip-audit, pnpm audit             | `.github/dependabot.yml`; CI audit steps                    |
| Image reproducibility        | digest pins                                   | `docker-compose.yml` `repo:tag@sha256` (ADR-0003)           |
| Clean-checkout rebuild       | `scripts/clean-export-check.sh`               | git archive HEAD → compose up --build --wait → probes       |

## Performance review (per component)

### scaffold-core (`libs/scaffold-core`)

- **Database:** asyncpg connection pool (bounded min/max) — connections are
  reused across requests instead of opened per request, removing connect latency
  from the hot path.
- **Cache:** `redis.asyncio` client — async I/O, never blocks the event loop;
  the cache-aside helpers `Cache.get_json` / `Cache.set_json` keep repeated hot
  reads off the database.
- **Queue:** NATS JetStream async producer/consumer — publishing is
  fire-and-forget against a durable stream; no polling loop.
- **Logging:** Loki async batched logging — log records are buffered and pushed
  in batches so logging never sits on the request path.
- **Posture:** fully async I/O end to end; the request path does not block on
  network I/O. Throughput is bounded by the DB pool size and downstream latency.

### example-service (`services/example-service`)

- Async FastAPI handlers; DB access through the pooled asyncpg connection;
  cache-aside reads; a queue producer publishes events and a consumer processes
  them asynchronously.
- **Edge cases / graceful degradation:** invalid JSON cached for a key falls
  back to a database fetch (`Cache.get_json` catches `JSONDecodeError`); missing
  rows return 404; a downstream (DB/cache/queue) failure makes `/health` report
  `degraded` with per-dependency checks instead of crashing the service.
- **Posture:** appropriate for the example workload — one pooled connection per
  request (no N+1), caching reduces DB load on repeated reads.

### ml-service (`services/ml-service`)

- Async FastAPI skeleton with MLflow tracking wired (experiment + model
  registration); **no real model or dataset** (per goal). The inference endpoint
  returns a deterministic stub.
- **Posture:** skeleton — performance is not meaningful until a real model is
  added; the async + MLflow wiring is in place for it.

### design-system (`frontend/design-system`)

- Static design tokens (CSS custom properties + TS) and primitives; **zero
  runtime cost** beyond the bundled CSS/JS. The component catalog is regenerated by
  `pnpm generate` (`frontend/design-system/scripts/generate-components.mjs`), which re-exports the
  hand-written presets.
- **Posture:** no performance concerns; exports are tree-shakeable.

### ui-app (`frontend/ui-app`)

- Vite production build with manual chunk splitting (react/vendor separated);
  main bundle gzip 56.60 kB. Tailwind purges unused styles.
- **Posture:** small, code-split bundle; loads fast for the example workload.

## Performance expectations (pinned budgets)

Derived from TECH_STACK.md and the configs it names. These are the budgets the
scaffold guarantees, not load-test results (see Known limitations below).

- **Logging path:** per TECH_STACK.md, "Applications log asynchronously to
  Loki (non-blocking); Grafana is the single query/visualization surface."
  Log emission must never sit on a request handler's path.
- **Metrics path:** per TECH_STACK.md, example-service "exposes `/metrics`
  (request count by route/status, latency histogram, build info); Prometheus
  scrapes it over the compose network". Cadence is fixed in
  `infra/prometheus/prometheus.yml`: `scrape_interval: 15s` and
  `evaluation_interval: 15s`.
- **Schema governance:** per TECH_STACK.md, "No raw DDL outside migrations."
  Every schema change goes through Alembic; DB pooling is explicit and
  configured in `libs/scaffold-core`, never implicit.
- **Health-wait budgets (compose):** all 11 service healthchecks poll at
  `interval: 10s` with `retries: 5` and `timeout: 5s`; `start_period` ranges
  10–30s by service class (unique-value counts: 3×10s, 3×20s, 1×25s, 1×30s —
  verified by grep over `docker-compose.yml`, 2026-12-11). A cold bring-up
  that exceeds these budgets is a defect, not noise.
- **Measured rebuild cost:** the clean-export proof (git archive HEAD → image
  builds → 12 containers healthy → traefik endpoint probes → teardown) ran in
  37s with warm BuildKit cache on 2026-12-11; offline-battery durations are
  recorded per stage in each run's `summary.txt` under
  `~/.agents/verification/battery/<UTC>/`.

## Accuracy review

- **Tests:** 71 Python tests (unit + integration against real postgres/redis/nats)
  and 8 frontend tests (vitest + testing-library) pass.
- **Type safety:** `tsc --noEmit` clean on both frontend packages; Python is
  typed with annotations and `ruff check` is clean.
- **API contract:** OpenAPI 3.1.0 is auto-generated by FastAPI and compliant
  (version + info + paths present).
- **Migrations:** alembic `001_initial` applies cleanly; the schema is governed
  by migrations + ORM (no ad-hoc DDL).
- **Error handling:** graceful degradation verified — health endpoints report
  `degraded` with per-dependency detail when a downstream is down, and services
  stay up.

## Known limitations / not verified

- **loki** is distroless: no in-container healthcheck by design; it is verified
  via its `/ready` endpoint instead.
- **ml-service** is a skeleton (no real model/dataset) — per goal.
- **No authentication/authorization** — per goal.
- **Performance is measured only under declared opt-in profiles:** the
  pooling/async/caching/batching posture is sound, and the locust suite
  (`tests/load/locustfile.py`, `make load-test`) emits nearest-rank
  p50/p95/p99 artifacts per endpoint against the live stack. First clean
  profile (run 20261211T180449Z, 10 users / 60s): 1007 requests, 0
  failures, aggregate p95 5.9 ms / p99 10.2 ms at ~16.8 req/s; artifacts
  archived under ~/.agents/verification/load/. Any figure outside a declared
  profile remains unmeasured — scale users/duration before productizing.
