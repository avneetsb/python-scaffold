# CI/CD setup

The scaffold's quality gates are designed to run in CI. `.github/workflows/`
holds the pipelines (the directory is committed; wire jobs as needed).

## Gates

Every component has lint + format + tests; CI runs them on push/PR.

### Python

```bash
uv sync
ruff check .
ruff format --check .
uv run pytest -q            # unit tests (integration opt-in)
```

### Frontend

```bash
pnpm install
pnpm lint
pnpm --filter @scaffold/design-system build
pnpm --filter @scaffold/design-system storybook:build
pnpm --filter @scaffold/ui-app build
pnpm --filter @scaffold/ui-app test
```

### Stack (end-to-end)

```bash
docker compose up -d --build
make ps                     # all services healthy
# smoke: /api/health, /ml/health, / (SPA)
```

## Suggested workflow shape

A single `ci.yml` with jobs: `lint` (ruff + eslint + prettier), `test-python`
(pytest), `test-frontend` (vitest), `build` (vite + storybook + docker images),
and optionally `e2e` (compose up + smoke). Cache the `uv` and `pnpm` stores
between runs.

## Notes

- Integration tests are opt-in (`RUN_INTEGRATION=1`) and need the live stack —
  run them in the `e2e` job, not the unit jobs.
- Secrets in CI are dev-only (OpenBao dev mode); never use real credentials.
- See [TESTING.md](TESTING.md) and [RELEASE_PROCESS.md](RELEASE_PROCESS.md).
