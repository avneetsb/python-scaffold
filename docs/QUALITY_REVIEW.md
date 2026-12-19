# Quality Review — Performance & Accuracy

> Final quality-gate artifact for the python-scaffold platform. Records the gate results and the per-component
> performance/accuracy review required by the architecture rules (every task
> ships with logging, edge-case handling, graceful error handling, and a
> performance/accuracy review). Verified values below are from this session's
> gate runs; anything not measured under load is called out under Limitations.

## Gate results

| Gate             | Tool                                           | Result                                                                         |
| ---------------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Lint (Python)    | `ruff check .`                                 | No issues found                                                                |
| Lint (frontend)  | `pnpm lint` (eslint)                           | No issues found                                                                |
| Format (Python)  | `ruff format --check .`                        | 100 files already formatted                                                    |
| Format (all)     | `pnpm format:check` (prettier)                 | All matched files use Prettier code style                                      |
| Tests (Python)   | `uv run pytest`                                | 71 passed, 0 failed, 6 skipped                                                 |
| Tests (frontend) | `pnpm --filter @scaffold/ui-app test` (vitest) | 8 passed                                                                       |
| Types (frontend) | `tsc --noEmit` (both packages)                 | clean                                                                          |
| Build (frontend) | `pnpm build`                                   | design-system built; ui-app main bundle gzip 56.60 kB                          |
| OpenAPI          | generated service `/openapi.json`              | openapi 3.1.0, title `<service>`, auto-generated — compliant                   |
| Docs             | `scripts/verify_docs.py`                       | 40/40 named docs, 3/3 architecture docs, 0 broken links (59 md scanned) — PASS |

## Enforcement mechanisms

Every repo guideline is enforced by a named gate — nothing relies on reviewer
memory. `scripts/verify_all.sh` is the single battery definition; CI mirrors
the same stages (`.github/workflows/ci.yml`). The clean-export proof
(`scripts/clean-export-check.sh`) stays on demand because it rebuilds every
image.

The five SDLC stages (plan/implement/verify/review/record) are canonically
mapped in [SDLC.md](guides/SDLC.md): per-stage tools, artifacts, and the
enforcing gate, plus the battery↔CI parity table.

| Guideline                    | Gate                                       | Config / rule that implements it                                                      |
| ---------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------- |
| Python lint                  | `ruff check .`                             | `[tool.ruff]` in `pyproject.toml`                                                     |
| Python format                | `ruff format --check .`                    | `[tool.ruff]` in `pyproject.toml`                                                     |
| Python types                 | `uv run mypy libs/*/src services/*/src`    | `[tool.mypy]` in `pyproject.toml`; PEP 561 `py.typed` marks                           |
| Python tests                 | `uv run pytest`                            | uv workspace; integration gated by `RUN_INTEGRATION`                                  |
| Frontend lint                | `pnpm lint` (eslint)                       | `eslint.config.mjs` (root flat config)                                                |
| Frontend types               | `tsc --noEmit` per package                 | `typecheck` scripts + tsconfig                                                        |
| Frontend tests               | vitest per package                         | `test` scripts                                                                        |
| Formatting (all files)       | `pnpm format:check` (prettier)             | `.prettierrc.json`, `.prettierignore`                                                 |
| Markdown lint                | `pnpm exec markdownlint-cli2 "**/*.md"`    | `.markdownlint-cli2.jsonc`                                                            |
| YAML lint                    | `yamllint .`                               | `.yamllint.yaml`                                                                      |
| Workflow syntax              | `actionlint`                               | default rules over `.github/workflows/`                                               |
| Workflow/dependency security | `zizmor .`                                 | default audits; dependabot cooldown ≥ 7 days everywhere                               |
| Shell scripts                | `shellcheck scripts/*.sh`                  | default rules                                                                         |
| Docs integrity               | `python3 scripts/verify_docs.py`           | named-docs set + link scan                                                            |
| Dependency freshness/safety  | dependabot, pip-audit, pnpm audit          | `.github/dependabot.yml`; CI audit steps                                              |
| Image reproducibility        | digest pins                                | `docker-compose.yml` `repo:tag@sha256` (image digest pinning)                         |
| Clean-checkout rebuild       | `scripts/clean-export-check.sh`            | git archive HEAD → compose up --build --wait → probes                                 |
| Template canary              | `make template-canary`                     | all-features render of `templates/service`; battery stages in `scripts/verify_all.sh` |
| Service sync                 | `python3 scripts/sync_services.py --check` | markers + generated baseline and file_sd targets in `pyproject.toml`                  |
| Doc target refs              | `python3 scripts/check_doc_refs.py`        | Makefile targets and repo paths named in docs                                         |
| Code duplication             | `pnpm exec jscpd --config .jscpd.json`     | `.jscpd.json` thresholds                                                              |
| API conventions              | `python3 scripts/check_api_conventions.py` | API conventions rules; runs over the canary's OpenAPI snapshot                        |
| Rule behaviour tests         | `make rules-test`                          | design-system behaviour and preset tests (vitest)                                     |
| Python lint rule-set         | `ruff check .`                             | `[tool.ruff.lint]` select incl. C90/BLE/PERF/PT/RET/T20 + `[tool.ruff.lint.mccabe]`   |
| Coverage floors              | `python3 scripts/check_coverage.py`        | `.coverage-baseline.json`; libs floor 90%, callers against the baseline               |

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

### Generated service (`templates/service` + `make new-service`)

- Async FastAPI handlers from the template; the db feature wires the pooled
  async engine, cache feature the pooled Redis client, queue feature the NATS
  producer/consumer helpers; the worker feature runs the background loop.
- **Edge cases / graceful degradation:** validation failures render as problem
  details; a missing cache resource is a refusal (503), never a silent
  fallback; liveness and readiness (`/health/live`, `/health/ready`) come from
  `libs/scaffold-service`.
- **Posture:** idempotent create (`Idempotency-Key`) and keyset pagination
  (API conventions) ship in the template; `make template-canary` runs the battery
  over an all-features generated service.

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
- **Metrics path:** per TECH_STACK.md, each generated service "exposes
  `/metrics` via `libs/scaffold-service` (request count by route/status,
  latency histogram, build info)"; Prometheus scrapes it over the compose
  network. Cadence is fixed in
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
  the directory `.artifacts/` (git-ignored, written by the scripts).

## Measurements (2026-12)

Live-stack measurements behind the pinned budgets and gates. Every figure links to
its raw artifacts go to `.artifacts/` (git-ignored) and are not published; none is quoted from a
transcript alone.

- **Canary load profile (p_budget):** a recorded development run
  (report.json, stats_stats.csv) carries the measured p95s that
  `tests/load/budgets.json` pins at x1.5 rounded up to 10 ms - items list 4.7 ms,
  ping 3.3, runs list 9.1, item create 5.0, run create 12.9 against budgets of
  10/10/20/10/20 ms. `make load-test PROFILE=canary` re-runs the budget gate on
  every execution. Clean two-replica proof: a recorded development run (zero failed
  requests, both replicas healthy before and after); gate re-run under scale:
  a recorded development run.
- **Process memory (s_mem):** `tests/test_metrics_process.py`
  asserts through Traefik that `/canary-svc/metrics` exposes a positive
  `process_resident_memory_bytes` (RUN_INTEGRATION=1 gates it). Allocator
  comparison baseline: `docs/perf/memory-baseline.md` with runs
  a recorded development run (default allocator) and a recorded development run.
- **Soak (m_soak):** a recorded development run - 30 minutes of
  canary load with per-minute docker-stats RSS: growth 10.77% against the 15%
  budget and final RSS within 75% of the container limit (absolute guard). The
  first run, a recorded development run, recorded the ~0.45 MiB/min steady creep
  (and ~0.33 MiB/min idle) that set the budget; deltas oscillated and metrics
  cardinality stayed bounded, so it is retention churn, not an unbounded leak.
- **Fault drill (t_fault, +):**
  a recorded development run - readiness 503 while redis is down and while
  nats is down, 200 after each recovery, list-create degrade assertions and the
  problem-details body naming 503; probes run in-container for determinism.
- **Memory-limit gate:** every service container is capped at 192 MiB in compose
  (`deploy.resources.limits.memory`, asserted by `tests/test_new_service.py`), and
  the soak's absolute guard fails any run whose final RSS exceeds 75% of that cap.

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
- **The canary load profile ships but is unmeasured:** `make load-test` (default
  `PROFILE=canary`) runs `tests/load/locustfile_canary.py` against a generated service;
  only the ping budget is committed (carried from the pre-harvest health read). Measured
  list/create/runs budgets land with the profile, which already exercises the runs API that the agent feature mounts.
- **No authentication/authorization** — by design.
- **Performance is measured only under declared opt-in profiles:** the
  pooling/async/caching/batching posture is sound, and the locust suite
  (`tests/load/locustfile_<PROFILE>.py` via `make load-test`) emits nearest-rank
  p50/p95/p99 artifacts per endpoint against the live stack. First clean
  profile (run 20261211T180449Z, 10 users / 60s): 1007 requests, 0
  failures, aggregate p95 5.9 ms / p99 10.2 ms at ~16.8 req/s; artifacts
  reproduced with `make load-test`. Any figure outside a declared
  profile remains unmeasured — scale users/duration before productizing.
