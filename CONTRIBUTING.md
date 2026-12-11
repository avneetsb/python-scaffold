# Contributing

Thanks for your interest in improving python-scaffold!

## Ground rules

- **Track work in beads.** This repo uses the `bd` CLI for all task tracking —
  not markdown TODO lists. Run `bd prime` for the workflow, `bd ready` to find
  available work, and `bd close <id>` when done. See [AGENTS.md](AGENTS.md).
- **One component per function.** There is exactly one database, cache, queue,
  gateway, secrets store, and logging stack. Never introduce a second of any.
- **Docs before code.** Structure, stack, and rules live in
  [docs/architecture/](docs/architecture/). A service or library that deviates
  needs an accepted [ADR](docs/adr/ADR.md).
- **Open-source tools only.** No proprietary dependencies.

## Development setup

```bash
cp .env.example .env        # review/adjust values
make up                     # docker compose up -d (whole stack)
make ps                     # confirm every service is healthy
uv sync                     # Python workspace dependencies
pnpm install                # frontend workspace dependencies
```

See [docs/guides/INSTALLATION.md](docs/guides/INSTALLATION.md) and
[docs/guides/DEVELOPMENT.md](docs/guides/DEVELOPMENT.md) for the full setup.

## Before opening a pull request

Run the quality gates for every component you touch:

```bash
ruff check . && ruff format --check .   # Python lint + format
uv run pytest -q                        # Python tests
pnpm lint                               # frontend lint
pnpm --filter @scaffold/ui-app build    # frontend build
```

Use the [pull request template](.github/PULL_REQUEST_TEMPLATE.md) and file
issues with the [issue template](.github/ISSUE_TEMPLATE.md).

## Code style

- Python: ruff (lint + format), 100-char lines, type hints encouraged.
- Frontend: ESLint + Prettier, TypeScript strict mode.
- Follow [docs/guides/STYLE_GUIDE.md](docs/guides/STYLE_GUIDE.md) and
  [docs/guides/CODING_STANDARDS.md](docs/guides/CODING_STANDARDS.md).

By contributing, you agree that your contributions will be licensed under the
[MIT License](LICENSE).
