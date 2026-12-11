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
│   ├── wiki/                    # wiki (+ WIKI_TEMPLATE)
│   ├── architecture/            # ARCHITECTURE, REPO_STRUCTURE, TECH_STACK (this folder)
│   ├── guides/                  # USER_GUIDE, USAGE, DEVELOPMENT, EXTENDING, ...
│   └── templates/               # BEAD_TEMPLATE, GENERAL_TEMPLATE, ...
├── libs/                        # shared Python helper libraries (no IO at import)
│   ├── scaffold-core/           # shared primitives: errors, types, pooling enforcement
│   ├── scaffold-config/         # OpenBao-backed config/secrets client
│   ├── scaffold-db/             # pooled SQLAlchemy engine + Alembic base
│   ├── scaffold-cache/          # pooled Redis client
│   ├── scaffold-queue/          # NATS JetStream producer/consumer helpers
│   ├── scaffold-logging/        # async Loki logging handler
│   └── scaffold-http/           # pooled httpx client
├── services/                    # deployable microservices
│   ├── example-service/         # FastAPI boilerplate proving the full pattern stack
│   │   ├── src/example_service/
│   │   ├── tests/
│   │   ├── migrations/          # Alembic migrations (governed schema)
│   │   ├── alembic.ini
│   │   ├── Dockerfile
│   │   └── pyproject.toml
│   └── ml-service/              # training + inference skeleton, MLflow wired in
│       ├── src/ml_service/
│       ├── tests/
│       ├── Dockerfile
│       └── pyproject.toml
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
│   │   └── provisioning/        # datasources + dashboards (IaC)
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
2. **`services/` are deployable units.** Each has its own `pyproject.toml`,
   `Dockerfile`, `tests/`, and (for DB-backed services) `migrations/`.
3. **`frontend/` holds the two JS packages.** `design-system` is the component
   library; `ui-app` consumes it. Neither hard-codes another's internals.
4. **`infra/` holds configuration, not application code.** Compose service
   definitions live in the root `docker-compose.yml`; their config files live here.
5. **`docs/` is the documentation suite.** Every doc named in the goal exists here.
6. **`.beads/` is committed.** It is the task ledger and the record of decisions.
7. **Harness/editor state is not committed.** `.pi/`, `.unipi/`, `.venv/`,
   `node_modules/`, `.env` are gitignored (see `.gitignore`).

## Naming

- Python packages: `scaffold-<area>` (lib) / `<name>-service` (service), import
  name `scaffold_<area>` / `<name>_service`.
- Frontend packages: `@scaffold/design-system`, `@scaffold/ui-app`.
- One component per function: never a second Redis/broker/gateway/secrets-store.
