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
Reference the issue number in the body when one exists (e.g. `Closes #123`).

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
mergeable when the gates pass and the Definition of Done is met with
quoted verification.

## Local state

Local tool state (`.venv/`, `node_modules/`, `.artifacts/`, caches, `.env`) is never
committed; `.gitignore` lists it.

## Releases

Tagged per [RELEASE_PROCESS.md](RELEASE_PROCESS.md).
