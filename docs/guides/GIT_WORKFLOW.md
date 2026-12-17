# Git workflow

## Branches

- `main` — the scaffold; always green (gates pass).
- Short-lived topic branches per bead/feature: `feat/...`, `fix/...`,
  `docs/...`, `chore/...`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <subject>

<body — what & why, quoting verification evidence>
```

Types: `feat`, `fix`, `docs`, `chore`, `test`, `refactor`, `style`, `perf`.
Name the bead id in the subject or body (e.g. `(scaffold-xjx.6.1-6.9)`).

## Before committing

```bash
make check                  # lint + format-check
uv run pytest -q            # Python tests
pnpm lint                   # frontend lint
```

Stage by explicit path; never bundle unrelated changes. Do not commit secrets,
`.env`, build artifacts (`dist/`, `storybook-static/`, `node_modules/`), or
harness state (`.pi/`, `.unipi/`).

## Pull requests

Use the [PR template](../../.github/PULL_REQUEST_TEMPLATE.md). A PR is
mergeable when the gates pass and the bead's Definition of Done is met with
quoted verification.

## beads + git

The `.beads/` ledger is committed (it is the record of decisions). Commit the
ledger alongside the code it describes. Cross-machine sync uses
`bd dolt push/pull` — see [AGENTS.md](../../AGENTS.md).

## Releases

Tagged per [RELEASE_PROCESS.md](RELEASE_PROCESS.md).

### Beads sync (Dolt)

Issues live in a local Dolt database (`.beads/dolt/`); cross-machine sync uses
`bd dolt push/pull` (a git-compatible protocol) stored under `refs/dolt/data` on
the git remote — separate from `refs/heads/*` where code lives.
`.beads/issues.jsonl` is a passive export, not the wire protocol. Anti-patterns:
don't treat the JSONL as source of truth, don't `bd import` during normal
operation. See the beads sync-concepts doc for the one-screen overview.
