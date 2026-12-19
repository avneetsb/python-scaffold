# python-scaffold

[![CI](https://github.com/avneetsb/python-scaffold/actions/workflows/ci.yml/badge.svg)](https://github.com/avneetsb/python-scaffold/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A **domain-agnostic, microservice-based platform scaffold**. It ships the pattern
stack as shared `libs/` plus a generator (`make new-service`) that renders a complete
FastAPI service with a database, cache, queue, async logging, and tests, so every new
service starts from a proven shape instead of a blank page.

> **Status: 0.1.0, local development only.** The scaffold runs on your machine via
> Docker Compose. It ships **no authentication or authorization** by design and is
> not intended for production or any network you do not control. See
> [SECURITY.md](SECURITY.md) and [Security architecture](docs/architecture/ARCHITECTURE.md).

## What you get

- **Shared libraries** (`libs/`): core, config, db, cache, queue, logging, http,
  service, agent, auth. Connection pools are explicit and bounded.
- **Service generator**: `make new-service name=<x>` renders a service from
  `templates/service` with optional feature fragments (`db`, `cache`, `queue`,
  `worker`, `agent`) and registers it in the workspace and the Traefik routing.
- **Local platform stack** (Docker Compose): Traefik ingress, PostgreSQL with
  TimescaleDB, Redis, NATS JetStream, OpenBao (secrets), Loki and Grafana (logs and
  dashboards), Prometheus (metrics and alert rules).
- **Frontend**: a React + TypeScript design system with Storybook and a Vite + Tailwind
  showcase application.
- **Quality gates**: ruff, mypy, pytest, ESLint, Prettier, Vitest, Playwright, and
  markdownlint, all run by `make check` and mirrored in CI.

## Quick start

Requirements: Docker with Compose v2, [uv](https://docs.astral.sh/uv/) (Python 3.12+),
[pnpm](https://pnpm.io/) with Node 22+.

```bash
cp .env.example .env   # defaults work locally; review before first use
make up                # docker compose up -d (whole stack)
make ps                # confirm every service is healthy
```

Then generate a service and open its API docs through Traefik:

```bash
make new-service name=demo   # renders services/demo and registers it
make up                      # the root compose includes services/demo/compose.yml
```

Open `http://localhost/demo/docs`. The full walkthrough is in the
[installation guide](docs/guides/INSTALLATION.md) and the
[first-service tutorial](docs/guides/TUTORIAL_FIRST_SERVICE.md).

## Architecture at a glance

```mermaid
flowchart LR
  client([client / UI]) --> traefik[Traefik :80]
  traefik -->|/| ui[ui-app showcase]
  traefik -->|/<service>| svc[generated service]
  svc --> pg[(PostgreSQL + TimescaleDB)]
  svc --> redis[(Redis cache)]
  svc --> nats[[NATS JetStream]]
  nats --> worker[worker loop]
  worker --> pg
  svc -.secrets.-> openbao[OpenBao]
```

One component per function: exactly one database, cache, queue, gateway, secrets
store, and logging stack. The rules are in
[Architecture](docs/architecture/ARCHITECTURE.md) and the
[Repository structure](docs/architecture/REPO_STRUCTURE.md).

## Repository layout

```text
libs/        shared Python helper libraries
services/    deployable services produced by the generator (empty in a fresh checkout)
templates/   the service template rendered by scripts/new_service.py (+ feature fragments)
frontend/    design-system (component library + Storybook) and ui-app (React application)
infra/       Traefik, OpenBao, Loki, Grafana, Prometheus, and Docker configuration
docs/        documentation: guides, architecture, ADRs, RFCs, specifications
scripts/     bootstrap, generation, and verification scripts
tests/       repository-level tests
```

## Documentation

- [Documentation hub](docs/README.md): every document, grouped by purpose.
- [Installation](docs/guides/INSTALLATION.md) and [Usage](docs/guides/USAGE.md).
- [Development](docs/guides/DEVELOPMENT.md): the daily loop and the quality gates.
- [Configuration](docs/CONFIGURATION.md) and [Troubleshooting](docs/guides/TROUBLESHOOTING.md).
- [API reference](docs/API.md), [Shared libraries index](docs/LIBS_INDEX.md).
- [Technology stack](docs/architecture/TECH_STACK.md) and [References](REFERENCES.md).
- Decisions and proposals: [ADR index](docs/adr/ADR.md), [RFC process](docs/rfc/RFC.md).
- [Changelog](CHANGELOG.md) and [Roadmap](ROADMAP.md).

## Development

```bash
make check       # lint, format check, typecheck, unit tests (the CI gate)
make format      # auto-format Python and frontend code
make test        # Python and frontend test suites
make verify      # full gate battery, raw output in .artifacts/ (git-ignored)
```

Python uses [uv](https://docs.astral.sh/uv/) workspaces with
[ruff](https://docs.astral.sh/ruff/). The frontend uses
[pnpm](https://pnpm.io/) workspaces with [ESLint](https://eslint.org/) and
[Prettier](https://prettier.io/). The full guide is in
[Development](docs/guides/DEVELOPMENT.md) and the [Testing guide](docs/guides/TESTING.md).

## Contributing and community

- [Contributing guide](CONTRIBUTING.md): how to propose, build, and review changes.
- [Code of Conduct](CODE_OF_CONDUCT.md): expected behavior in every project space.
- [Support](SUPPORT.md): where to ask questions and report bugs.
- [Security policy](SECURITY.md): how to report a vulnerability privately.
- [Maintainers](MAINTAINERS.md) and [Code owners](.github/CODEOWNERS).

## License

Released under the [MIT License](LICENSE). Third-party licences are tracked in
`licenses/`; see [REFERENCES.md](REFERENCES.md) for the projects this scaffold builds on.
