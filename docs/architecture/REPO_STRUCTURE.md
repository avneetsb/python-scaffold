# Repo structure (enforced)

This is the enforced directory tree. Code goes where this document says it goes;
a service or library that deviates needs an accepted ADR.

```text
python-scaffold/
├── .beads/                      # beads ledger (COMMITTED — source of truth for tasks)
├── .github/
│   ├── workflows/               # CI (lint, format-check, test, build)
│   ├── ISSUE_TEMPLATE/          # issue templates
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/                        # the enforced documentation suite
│   ├── adr/                     # architecture decision records (+ ADR_TEMPLATE)
│   ├── rfc/                     # request-for-comments (+ RFC_TEMPLATE)
│   ├── architecture/            # ARCHITECTURE, REPO_STRUCTURE, TECH_STACK (this folder)
│   ├── guides/                  # USER_GUIDE, USAGE, DEVELOPMENT, EXTENDING, ...
│   └── templates/               # BEAD_TEMPLATE, ...
├── libs/                        # shared Python helper libraries (no IO at import)
│   ├── scaffold-core/           # shared primitives: errors, types, pooling enforcement
│   ├── scaffold-config/         # OpenBao-backed config/secrets client
│   ├── scaffold-db/             # pooled SQLAlchemy engine + Alembic base
│   ├── scaffold-cache/          # pooled Redis client
│   ├── scaffold-queue/          # NATS JetStream producer/consumer helpers
│   ├── scaffold-logging/        # async Loki logging handler
│   ├── scaffold-http/           # pooled httpx client
│   ├── scaffold-service/        # shared service foundation: settings, lifecycle, health, metrics
│   ├── scaffold-agent/          # agentic runtime: runs, steps, events, budgets, LLM client
│   └── scaffold-auth/           # single-user API-key bearer auth (ADR-0011)
├── services/                    # deployable units produced by the generator
│                                # (empty in a fresh checkout)
├── templates/                   # rendered by scripts/new_service.py (make new-service)
│   └── service/
│       ├── features/            # opt-in fragments: db, cache, queue, worker, agent
│       ├── migrations/          # Alembic env template (db feature)
│       ├── src/                 # package init, api, config, main
│       └── tests/               # api, errors, list, loop-lag, openapi-snapshot
├── frontend/
│   ├── design-system/           # React+TS component library + Storybook (+ Dockerfile)
│   │   ├── src/
│   │   ├── stories/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── ui-app/                  # React+TS+Vite+Tailwind app consuming design-system
│       ├── src/
│       ├── public/
│       ├── Dockerfile
│       └── package.json
├── infra/
│   ├── traefik/                 # Traefik static + dynamic config
│   ├── openbao/                 # OpenBao config + init/unseal script
│   ├── loki/                    # Loki config
│   ├── grafana/
│   │   └── provisioning/        # datasources + dashboards + alerting (IaC)
│   └── docker/                  # shared base images / build args
├── scripts/                     # bootstrap, migration, and maintenance scripts
├── tests/                       # repo-level integration tests (cross-service)
├── docker-compose.yml           # the whole stack, one command (make up)
├── .env.example                 # documented config surface (copy to .env)
├── pyproject.toml               # uv workspace root + ruff/pytest/mypy config
├── package.json                 # pnpm workspace root + eslint/prettier
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── eslint.config.mjs
├── Makefile                     # developer task runner
├── AGENTS.md / CLAUDE.md        # agent lifecycle config (pi/codex/claude/...)
└── .github/copilot-instructions.md
```

## Rules for where code lives

1. **`libs/` is for shared code with no deployment of its own.** If two or more
   services need it, it is a lib. Libs must not perform IO at import time.
2. **`services/` are deployable units,** produced by `make new-service` from
   `templates/service` — never hand-copied. Each has its own `pyproject.toml`,
   `compose.yml` (included from the root compose), `tests/`, and (with the db
   feature) `migrations/`.
3. **`frontend/` holds the two JS packages.** `design-system` is the component
   library; `ui-app` consumes it. Neither hard-codes another's internals.
4. **`infra/` holds configuration, not application code.** Infra config files
   live here; infra service definitions live in the root `docker-compose.yml`. A
   generated service brings its own `compose.yml`, which the root file includes.
5. **`docs/` is the documentation suite.** Every doc named in the goal exists here.
6. **`.beads/` is committed.** It is the task ledger and the record of decisions.
7. **Harness/editor state is not committed.** `.pi/`, `.unipi/`, `.venv/`,
   `node_modules/`, `.env` are gitignored (see `.gitignore`).

## Naming

- Python packages: `scaffold-<area>` (lib), import name `scaffold_<area>`. A
  generated service is named by `make new-service name=<name>`; its package is
  the same name with hyphens as underscores.
- Frontend packages: `@scaffold/design-system`, `@scaffold/ui-app`.
- One component per function: never a second Redis/broker/gateway/secrets-store.
