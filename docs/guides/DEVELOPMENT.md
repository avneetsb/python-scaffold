# Development

## Workspace layout

- `libs/` — shared Python helpers (no IO at import).
- `services/` — deployable microservices.
- `frontend/` — design-system + ui-app (pnpm workspace).
- `infra/` — Compose service config (Traefik, OpenBao, Loki, Grafana).
- `docs/` — the documentation suite. `.beads/` — the task ledger.

See [REPO_STRUCTURE.md](../architecture/REPO_STRUCTURE.md) for the enforced
tree and where code lives.

## Daily loop

```bash
make up                     # stack running
uv sync && pnpm install     # deps
# ... edit ...
make check                  # lint + format-check (CI gate)
uv run pytest -q            # Python tests
pnpm --filter @scaffold/ui-app test   # frontend tests
```

## Adding a library or service

- A shared helper used by 2+ services → a lib in `libs/` (no IO at import).
- A deployable unit → a service in `services/` (own pyproject, Dockerfile,
  tests, migrations).

See [EXTENDING.md](EXTENDING.md) and [ADDING_NEW_FEATURES.md](ADDING_NEW_FEATURES.md).

## Quality gates

Every component has a linter + formatter + tests:

- Python: ruff (lint+format), pytest, mypy (wired into the battery).
- Frontend: ESLint, Prettier, Vitest, TypeScript, Storybook build.
- Repo-wide: prettier, markdownlint-cli2, yamllint, actionlint, zizmor,
  shellcheck — every one wired into the battery and CI.

Run `make verify` (the full offline battery, `scripts/verify_all.sh`) before
committing; `make verify-full` adds the integration tier against a live
stack. Stage map and CI parity: [SDLC.md](SDLC.md).

## Task tracking

All work is tracked in beads (`bd`). Run `bd prime`, `bd ready`, claim with
`bd update <id> --claim`, close with `bd close <id>`. See
[AGENTS.md](../../AGENTS.md).

## Structured log fields

Every JSON log line from a service carries the same keys, so logs are selectable by run or by
request with no per-service special cases:

| Field            | Source                                                        | Loki label            |
| ---------------- | ------------------------------------------------------------- | --------------------- |
| `service`        | the service name given to `configure_logging`                 | yes (`service`)       |
| `correlation_id` | the request's `X-Correlation-ID`, or `null` outside a request | no (high cardinality) |
| `run_id`         | `extra={"run_id": ...}` on the log call, or `null`            | no (high cardinality) |
| `step_id`        | `extra={"step_id": ...}` on the log call, or `null`           | no (high cardinality) |

Filter by `correlation_id` or `run_id` as line filters in LogQL, for example
`{service="workflow-service"} |= "run-9"`. Only `service` is a stream label: promoting run or
request ids to labels would create one Loki stream per run.
