# python-scaffold

A **domain-agnostic, microservice-based platform scaffold**. It ships the full
pattern stack as shared `libs/` plus a generator that renders a complete
microservice — API, database, cache, queue, async logging, tests — so every
future service is spawned from a proven shape instead of a blank page.

- **Local setup only**, directly accessible. **No authentication/authorization.**
- **Docker Compose only** — one person can bring up the whole stack. No Kubernetes, no Helm.
- **Open-source tools only.**

This page is the central starting point for humans and agents. Every document in
the project is linked from here, either directly or through its hierarchy index.

## Start here

- [Installation](docs/guides/INSTALLATION.md): prerequisites and the cold-build walkthrough.
- [Usage](docs/guides/USAGE.md): run the stack and a generated service end to end.
- [Development](docs/guides/DEVELOPMENT.md): daily loop, quality gates, and the verify battery.
- [Documentation hub](docs/README.md): the hierarchy index for everything under `docs/`.
- [llms.txt](llms.txt): machine-readable index for LLM agents.

## Quick start

```bash
cp .env.example .env        # review/adjust values (defaults work locally)
make up                     # docker compose up -d  (whole stack)
make ps                     # confirm every service is healthy
```

Then generate a service and open its API docs at its Traefik route
(`http://localhost/demo/docs`):

```bash
make new-service name=demo   # renders services/demo, registers it in the workspace
make up                      # the root compose includes services/demo/compose.yml
```

See [API](docs/API.md) and [Architecture](docs/architecture/ARCHITECTURE.md).

```mermaid
flowchart LR
  client([client / UI]) --> traefik[Traefik :80]
  traefik -->|/| ui[ui-app showcase]
  traefik -->|/<service>| svc[generated service]
  svc --> pg[(Postgres + TimescaleDB)]
  svc --> redis[(Redis cache)]
  svc --> nats[[NATS JetStream]]
  nats --> worker[worker loop]
  worker --> pg
  svc -.secrets.-> openbao[OpenBao]
```

Building a new product from an idea? Start with the [idea-to-product runbook](docs/guides/IDEA_TO_PRODUCT.md).

## Repository layout

```text
libs/        shared Python helper libraries (core, config, db, cache, queue, logging, http, service, agent, auth)
services/    deployable units produced by the generator (empty in a fresh checkout)
templates/   the service template rendered by scripts/new_service.py (+ feature fragments)
frontend/    design-system (component library + Storybook) and ui-app (React app)
infra/       Traefik / OpenBao / Loki / Grafana / shared Docker config
docs/        the enforced documentation suite (ADR, SPEC, WIKI, RFC, guides, templates)
scripts/     bootstrap and maintenance scripts
tests/       repo-level integration tests
```

The full enforced tree and the rules for where code lives are in
[Repository structure](docs/architecture/REPO_STRUCTURE.md).

## Technology stack (fixed)

| Function         | Component                                |
| ---------------- | ---------------------------------------- |
| API framework    | FastAPI                                  |
| ORM / migrations | SQLAlchemy + Alembic                     |
| Database         | PostgreSQL + TimescaleDB                 |
| Cache            | Redis                                    |
| Queue (events)   | NATS JetStream                           |
| Ingress / egress | Traefik                                  |
| Secrets          | OpenBao                                  |
| Async logging    | Grafana Loki + Grafana                   |
| UI               | React + TypeScript + Vite + Tailwind CSS |
| Task ledger      | beads CLI (`bd`), `.beads/` committed    |

One component per function. Full rationale in
[Technology stack](docs/architecture/TECH_STACK.md) and the
[Tools and tech stack inventory](docs/architecture/TECH_STACK.md).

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

Working guides: [Coding standards](docs/guides/CODING_STANDARDS.md),
[Style guide](docs/guides/STYLE_GUIDE.md), [Testing](docs/guides/TESTING.md),
[Extending](docs/guides/EXTENDING.md), [Adding new features](docs/guides/ADDING_NEW_FEATURES.md),
[Migration](docs/guides/MIGRATION.md), [Glossary](docs/guides/GLOSSARY.md),
[SDLC](docs/guides/SDLC.md), [Git workflow](docs/guides/GIT_WORKFLOW.md),
[Release process](docs/guides/RELEASE_PROCESS.md), [CI/CD setup](docs/guides/CI_CD_SETUP.md).

## Operate

- [User guide](docs/guides/USAGE.md): operating the stack day to day.
- [Troubleshooting](docs/guides/TROUBLESHOOTING.md): common install and runtime failures with fixes.
- [Configuration](docs/CONFIGURATION.md): environment and configuration contracts.
- [Spec](docs/SPEC.md): functional specification of the scaffolded capabilities.
- [Quality review](docs/QUALITY_REVIEW.md): measured gate results and the per-component review.
- [Performance baseline](docs/PERFORMANCE.md): measured p50/p95/p99 per endpoint from real load runs.
- [Changelog](CHANGELOG.md), [Roadmap](ROADMAP.md).

## Decisions, research and knowledge

- [ADR index](docs/adr/ADR.md): accepted architecture decisions; [ADR template](docs/adr/ADR_TEMPLATE.md).
- [RFC process](docs/rfc/RFC.md): proposal flow for stack and rule changes; [RFC template](docs/rfc/RFC_TEMPLATE.md).
- [Architecture spike: agent memory](docs/architecture/spikes/agent-memory.md).

## Plans and reports

- [Python scaffold plan](plan/2026-12-11_python-scaffold.md) and its [beads ledger](plan/2026-12-11_python-scaffold-beads-ledger.md).
- [Agentic scaffold plan](plan/2026-12-12_agentic-scaffold.md) and its [beads ledger](plan/2026-12-12_agentic-scaffold-beads-ledger.md).
- [Design-system uplift plan](plan/2026-12-12_design-system-finance-uplift.md) (draft: research, in-house kernels, and financial modules).
- [Design-system acceptance trace](plan/2026-12-12_acceptance-trace.md): quoted gate outputs and named gaps for scaffold-rx1.7.1 (not a completion claim).
- [Attribution review](plan/evidence-2026-12-13-h3-attribution-review.md): per-claim source checks.
- [Quality-uplift plan](plan/2026-12-13_quality-uplift.md) (goal `scaffold-7xi`): service-less scaffold, generator
  guardrails and agent-ready docs, with its [beads ledger](plan/2026-12-13_quality-uplift-beads-ledger.md).
- [Run 74 status](plan/status-2026-12-12-run74.md) and [run 78 verification](plan/verify-2026-12-12-run78.md): design-system status and verification snapshots.
- [Goal diagnostics](plan/2026-12-11_goal-mxj7wzp8-diagnostics.md), [hardening](plan/2026-12-11_goal-mxj7wzp8-hardening.md), and [final report](plan/2026-12-11_goal-mxj7wzp8-final-report.md).
- [Final report](FINAL_REPORT.md).

## Generator

- `make new-service name=<x>` renders a complete service from `templates/service`, registers it
  in the uv workspace and the root compose's include list, and wires its Traefik route. Opt-in
  feature fragments (`db`, `cache`, `queue`, `worker`, `agent`) live in `templates/service/features/`.
- [Summarise prompt v1](libs/scaffold-agent/prompts/summarize/v1.md): the versioned prompt the shared research-and-summarize workflow renders.

## Frontend

- [Design-system research index](frontend/design-system/docs/research/README.md): per-component and finance research records.
- [Color guidelines](frontend/design-system/docs/COLOR_GUIDELINES.md): design-system colour rules.
- [Style language](frontend/design-system/docs/STYLE_LANGUAGE.md): design-system visual language.

## Agent support

This repo is configured for agentic development out of the box across
**pi, codex, claude, antigravity and copilot**.

- [AGENTS.md](AGENTS.md): canonical agent rules for pi, codex and antigravity.
- [CLAUDE.md](CLAUDE.md): Claude Code entry point.
- [Copilot instructions](.github/copilot-instructions.md): GitHub Copilot entry point.
- [Research and reuse skill](.agents/skills/research-and-reuse/SKILL.md): search existing helpers and docs before writing new code.
- [Intake skill](.agents/skills/intake/SKILL.md): turn a one-line idea into an accepted spec in `docs/specs/`.
- [Scaffold new work skill](.agents/skills/scaffold-new-work/SKILL.md): create services, workflows and UI clients through the generators.
- [Plan-from-spec skill](.agents/skills/plan-from-spec/SKILL.md): decompose an accepted spec into beads whose DoD derives from its scenarios.
- [Agent security threat model](docs/architecture/AGENT_SECURITY.md): threats, controls and residual risks for the agent runtime.
- [llms.txt](llms.txt): machine-readable index; its links are script-checked by
  `scripts/verify_docs.py` so every entry resolves.

## Contributing and community

- [Pull request template](.github/PULL_REQUEST_TEMPLATE.md), [Issue template](.github/ISSUE_TEMPLATE.md).

## License

See [LICENSE](LICENSE).

## Project policies

- [Contributing](CONTRIBUTING.md): how to propose and review changes.
- [Security policy](SECURITY.md): how to report a vulnerability privately.
