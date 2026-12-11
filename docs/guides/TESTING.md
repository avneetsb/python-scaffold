# Testing

## Python

```bash
uv run pytest -q                          # all Python tests
uv run pytest services/example-service -q # one service
uv run pytest libs/scaffold-cache -q      # one lib
```

- Config: root `pyproject.toml` → `[tool.pytest.ini_options]` (asyncio auto
  mode, testpaths tests/libs/services).
- Unit tests use fakes/mocks (no live infra). Integration tests are opt-in via
  `RUN_INTEGRATION=1` and hit the live compose stack.
- Coverage: `uv run pytest --cov` (pytest-cov installed).

## Frontend

```bash
pnpm --filter @scaffold/ui-app test        # vitest
```

- Vitest + @testing-library/react; jsdom environment.
- The design-system catalog is verified by its Storybook build (every component
  has a story).

## What to test

Every task carries logging, edge-case handling, graceful error handling, and a
performance/accuracy review (architecture rule 10). Test:

- Happy path + edge cases (empty, missing, invalid).
- Error paths (404/409/422/503/500 JSON bodies).
- Pooling limits are asserted (architecture rule 4).

## CI

See [CI_CD_SETUP.md](CI_CD_SETUP.md).
