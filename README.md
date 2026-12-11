# python-scaffold

A **domain-agnostic, microservice-based platform scaffold**. It ships one example
boilerplate microservice that proves the full pattern stack end to end — API,
database, cache, queue, async logging, tests — so every future service can be
spawned from a proven shape instead of a blank page.

- **Local setup only**, directly accessible. **No authentication/authorization.**
- **Docker Compose only** — one person can bring up the whole stack. No Kubernetes, no Helm.
- **Open-source tools only.**

## Quick start

```bash
cp .env.example .env        # review/adjust values (defaults work locally)
make up                     # docker compose up -d  (whole stack)
make ps                     # confirm every service is healthy
```

Then open the example service API docs at the Traefik route (see
[docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)).

## Repository layout

```text
libs/        shared Python helper libraries (config, db, cache, queue, logging, http)
services/    deployable microservices (example-service, ml-service)
frontend/    design-system (component library + Storybook) and ui-app (React app)
infra/       Traefik / OpenBao / Loki / Grafana / shared Docker config
docs/        the enforced documentation suite (ADR, SPEC, WIKI, RFC, guides, templates)
scripts/     bootstrap and maintenance scripts
tests/       repo-level integration tests
```

The full enforced tree and the rules for where code lives are in
[docs/architecture/REPO_STRUCTURE.md](docs/architecture/REPO_STRUCTURE.md).

## Technology stack (fixed)

| Function             | Component                                |
| -------------------- | ---------------------------------------- |
| API framework        | FastAPI                                  |
| ORM / migrations     | SQLAlchemy + Alembic                     |
| Database             | PostgreSQL + TimescaleDB                 |
| Cache                | Redis                                    |
| Queue (events)       | NATS JetStream                           |
| Ingress / egress     | Traefik                                  |
| Secrets              | OpenBao                                  |
| Async logging        | Grafana Loki + Grafana                   |
| ML tracking/registry | MLflow                                   |
| UI                   | React + TypeScript + Vite + Tailwind CSS |
| Task ledger          | beads CLI (`bd`), `.beads/` committed    |

One component per function. Full rationale in
[docs/architecture/TECH_STACK.md](docs/architecture/TECH_STACK.md).

## Development

```bash
make lint        # ruff + eslint
make format      # auto-format everything
make check       # lint + format-check (CI gate)
make test        # pytest + frontend tests
```

Python uses [uv](https://docs.astral.sh/uv/) workspaces and [ruff](https://docs.astral.sh/ruff/)
for lint+format. The frontend uses [pnpm](https://pnpm.io/) workspaces with
[ESLint](https://eslint.org/) + [Prettier](https://prettier.io/).

## Agent support

This repo is configured for agentic development out of the box across
**pi, codex, claude, antigravity and copilot**. See `AGENTS.md`, `CLAUDE.md`,
and `.github/copilot-instructions.md`.

A machine-readable index for LLM agents lives at
[`llms.txt`](llms.txt); its links are script-checked by
`scripts/verify_docs.py` so every entry resolves.

## Documentation

The enforced documentation suite lives in [`docs/`](docs/). Start with
[docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md).

## License

See [LICENSE](LICENSE).
