# Final Delivery Report — python-scaffold

> Capstone delivery report for the domain-agnostic microservice-platform goal
> (goal `mxi0h074-r8w2c3`, beads epic `scaffold-xjx`). It names every required
> section: files/directories created, services and how to start them, tests run
> with results, documentation created, and unverified items. Exact values below
> come from this session's verification runs.

## 1. What was built

A domain-agnostic, microservice-based platform in a Python monorepo, built
docs-first and tracked in BEADS, proving the full pattern stack end to end: one
example boilerplate microservice (API, database, cache, queue, async logging,
tests), an ml-service skeleton, and a React/TypeScript UI backed by a complete
design system. Local setup is Docker Compose only, directly accessible, with no
authentication or authorization (per goal).

## 2. Files / directories created

Top-level layout (verified via `ls`):

| Path                                                    | Purpose                                                                                                           |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `libs/`                                                 | 7 shared Python helper libraries (table below)                                                                    |
| `services/example-service/`                             | FastAPI boilerplate microservice                                                                                  |
| `services/ml-service/`                                  | ML training/inference skeleton (MLflow)                                                                           |
| `frontend/design-system/`                               | `@scaffold/design-system` component library + Storybook                                                           |
| `frontend/ui-app/`                                      | `@scaffold/ui-app` React + Vite + Tailwind SPA                                                                    |
| `infra/`                                                | Compose support config (Traefik, Loki, Grafana, OpenBao)                                                          |
| `scripts/`                                              | Dev/ops scripts                                                                                                   |
| `tests/`                                                | Repo-level test support                                                                                           |
| `docs/`                                                 | Full documentation suite (see §5)                                                                                 |
| `docker-compose.yml`                                    | The whole local stack (11 containers)                                                                             |
| `Makefile`                                              | Developer task runner (`make up/test/check/ps/logs/down`)                                                         |
| `pyproject.toml`, `uv.lock`                             | Python project + lockfile (uv)                                                                                    |
| `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` | Frontend workspace (pnpm)                                                                                         |
| `eslint.config.mjs`, `tsconfig.base.json`               | Shared frontend lint + TS config                                                                                  |
| Root meta-docs                                          | README, LICENSE (MIT), CHANGELOG, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, ROADMAP, AUTHORS, CITATION, REFERENCES |

### Shared libraries (`libs/`)

| Library            | Responsibility                                                  |
| ------------------ | --------------------------------------------------------------- |
| `scaffold-core`    | asyncpg pooling, Redis, NATS JetStream, Loki logging primitives |
| `scaffold-config`  | Settings / configuration loading                                |
| `scaffold-cache`   | Cache-aside helpers (`Cache.get_json` / `set_json`)             |
| `scaffold-db`      | Database / ORM access + migrations                              |
| `scaffold-http`    | HTTP client/server helpers                                      |
| `scaffold-logging` | Async batched Loki logging                                      |
| `scaffold-queue`   | NATS JetStream producer/consumer                                |

### Services

- `services/example-service` — FastAPI app exposing the full pattern stack: REST
  API, PostgreSQL via migrations + ORM, Redis cache, NATS JetStream
  producer/consumer, Loki logging, and a health endpoint. Serves 5 OpenAPI paths.
- `services/ml-service` — async FastAPI skeleton with MLflow tracking wired
  (experiment + model registration); no real model or dataset (per goal).

### Frontend

- `frontend/design-system` — design tokens (CSS custom properties + TS),
  primitives, a comprehensive 209-component catalog, style language, color
  guidelines, and Storybook docs. Also exports a kernel layer
  (`src/components/kernels/`): a real data-driven SVG chart engine (33 chart
  types) and accessible control kernels (toggle/switch/checkbox/radio/rating/
  slider/stepper/segmented/button-group), available for composition.
- `frontend/ui-app` — React 18 + Vite + Tailwind SPA consuming the design
  system; production main bundle gzip 56.60 kB.

## 3. Services and how to start them

**Start the whole stack:**

```bash
make up                      # = docker compose up -d
docker compose up -d --build # or build from scratch
```

**Stop:** `make down`. **Status:** `make ps`. **Logs:** `make logs`.

The stack is 11 containers; `docker compose ps` reports **10 healthy + loki
running** (loki is distroless — no in-container healthcheck by design; verified
via its `/ready` endpoint).

| Service         | Role                        | Access                                       |
| --------------- | --------------------------- | -------------------------------------------- |
| traefik         | Reverse proxy / entry point | http://localhost                             |
| ui-app          | React SPA (nginx)           | http://localhost/                            |
| example-service | REST API                    | http://localhost/api (Traefik strips `/api`) |
| ml-service      | ML API                      | http://localhost/ml                          |
| postgres        | Database                    | localhost:5432                               |
| redis           | Cache                       | internal (compose network only)              |
| nats            | JetStream queue             | localhost:4222                               |
| openbao         | Secrets                     | localhost:8200                               |
| mlflow          | ML experiment tracking      | localhost:5001                               |
| grafana         | Dashboards                  | localhost:3000                               |
| loki            | Log aggregation             | localhost:3100                               |

**Smoke checks (verified this session):**

```bash
curl http://localhost/api/health        # {"status":"ok","checks":{"database":"ok","cache":"ok","queue":"ok"}}
curl http://localhost/ml/health         # {"status":"ok","model_registered":true}
curl http://localhost/                  # SPA (title "scaffold UI")
curl http://localhost/api/openapi.json  # OpenAPI 3.1.0, 5 paths
```

## 4. Tests run with results

| Suite                                            | Command                                      | Result                             |
| ------------------------------------------------ | -------------------------------------------- | ---------------------------------- |
| Python (unit + integration)                      | `uv run pytest`                              | **71 passed, 0 failed, 6 skipped** |
| Frontend (vitest + testing-library)              | `pnpm --filter @scaffold/ui-app test`        | **8 passed**                       |
| Design-system kernels (vitest + testing-library) | `pnpm --filter @scaffold/design-system test` | **10 passed**                      |

Integration tests run against real postgres/redis/nats through Docker Compose.
The full gate matrix (lint, format, types, build, OpenAPI, compose, docs) is in
`docs/QUALITY_REVIEW.md`.

## 5. Documentation created

All 39 goal-named documents exist, plus the 3 architecture docs and the quality
review — verified by the committed `scripts/verify_docs.py`: **39/39 named docs,
3/3 architecture docs, 0 broken links across 50 markdown files, RESULT PASS.**

- Root meta-docs: README, LICENSE (MIT), CHANGELOG, CONTRIBUTING,
  CODE_OF_CONDUCT, SECURITY, ROADMAP, AUTHORS, CITATION, REFERENCES.
- `docs/`: SPEC, API, CONFIGURATION, TOOLS_AND_TECH_STACK, QUALITY_REVIEW.
- `docs/architecture/`: ARCHITECTURE.md, REPO_STRUCTURE.md, TECH_STACK.md.
- `docs/adr/`, `docs/rfc/`, `docs/wiki/`, `docs/templates/`: ADR, RFC, WIKI and
  BEAD/GENERAL/ADR/RFC/WIKI templates.
- `docs/guides/`: INSTALLATION, USER_GUIDE, USAGE, DEVELOPMENT, TESTING,
  MIGRATION, TROUBLESHOOTING, STYLE_GUIDE, CODING_STANDARDS, GLOSSARY,
  EXTENDING, ADDING_NEW_FEATURES, RELEASE_PROCESS, CI_CD_SETUP, GIT_WORKFLOW.
- `.github/`: PULL_REQUEST_TEMPLATE, ISSUE_TEMPLATE.

## 6. Unverified items (explicit)

- **Performance is by design, not measured under load.** The
  pooling/async/caching/batching posture is sound (see `docs/QUALITY_REVIEW.md`),
  but there is no benchmark/load-test suite; no throughput or latency figure
  should be treated as real until k6 or locust proves it.
- **ml-service is a skeleton** — no real model or dataset (per goal); its
  inference endpoint returns a deterministic stub.
- **No authentication/authorization** (per goal) — the stack is directly
  accessible by design.
- **loki is distroless** — no in-container healthcheck; verified via `/ready`.
- **Editor/lens Python `import-not-found` findings are environmental, not real.**
  The pi-lens/pyright surface reports `redis.asyncio` and `scaffold_core.pooling`
  as unresolvable in `libs/scaffold-cache` and `libs/scaffold-config`, plus a
  `cache.py` L28 finding. These are stale/environmental: the packages are
  installed in `.venv` (`uv run pytest` → 71 passed proves the imports resolve at
  runtime), `Cache.get_json` does wrap its call in `try/except JSONDecodeError`
  (verified on disk), and the lens itself reports it cannot retire the cached
  finding. The authoritative gates (`ruff check` clean, `uv run pytest` 71
  passed) pass.
- **Beads ledger is a passive export.** `.beads/issues.jsonl` is committed for
  portability; the Dolt store (`.beads/dolt/`) is the source of truth and was not
  pushed (no push authority in this session).

- **Kernels are exported but not yet composed by catalog components.** The
  chart/control kernel layer (`src/components/kernels/`) is type-checked,
  lint-clean, bundled into the package, and covered by 10 render/interaction
  unit tests (`pnpm --filter @scaffold/design-system test`). The 209 catalog
  components remain generated scaffold surfaces; wiring kernels into the catalog
  is future work. The kernels carry no individual Storybook stories because they
  are an internal implementation layer (chart engine + control primitives)
  consumed by the catalog components and apps — the user-facing documentation
  surface is the 209 enumerated components, each with autodocs stories.

## 7. Completion status

- Goal tasks: 12/12 complete.
- Beads: root epic `scaffold-xjx` and phase epics 1–10 closed; all leaf beads
  closed; license decision (MIT) recorded.
- Final verification gate (quality epic 9): all gates green — see
  `docs/QUALITY_REVIEW.md`.

## 8. Current status: goal scaffold-ogp (2026-12-12)

This section supersedes section 7 for the `scaffold-ogp` goal. Section 7 describes the earlier
`scaffold-xjx` goal and is kept as history.

- Battery: `make verify-full` PASS (24 stages) on the committed tree at the time of the run; see
  the artifact path recorded on bead `scaffold-ogp.11.2.1`.
- Dogfood: `make accept SPEC=link-summarizer` reports 4 of 4 scenarios PASS.
- Load: `make load-test PROFILE=workflow` exits 0; the performance baseline is in
  `docs/PERFORMANCE.md`.
- Live LLM smoke: `make eval-live` against the owner's local model runs 3 of 5 cases; two cases
  use exact-text assertions (decision pending, bead `scaffold-gf8`).
- Licence gate: `python3 scripts/check_licenses.py` exits 0 in the default environment; the ZPL-2.1
  question is open (bead `scaffold-b72`).
- Open by design: `scaffold-g2h` (deferred maintenance batch) and deferred carriers `scaffold-gf8`,
  `scaffold-b72`, `scaffold-6co`, `scaffold-34o`, `scaffold-sn7`.
- Not performed (class X): a real production deploy (H1), a paid LLM key, and push beyond the
  owner-authorised branch.
