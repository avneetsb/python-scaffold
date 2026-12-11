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

## Load testing (opt-in)

`tests/load/locustfile.py` drives the live stack through Traefik with a
weighted mix across its proving surfaces: pooled-DB health reads, cache-aside
item lists, item creates (uuid-unique names), NATS event ingest, and
TimescaleDB metric inserts. Prerequisite: `make up` with a healthy stack.

```bash
make load-test                                   # default: 10 users, 5/s spawn, 60s
LOAD_USERS=50 LOAD_DURATION=300s make load-test  # heavier profile
```

Every run writes nearest-rank p50/p95/p99/max/count per endpoint plus an
aggregate to `~/.agents/verification/load/<UTC timestamp>/` (`report.json` +
`summary.md`). The locust extra is pinned in `uv.lock` under
`services/example-service [project.optional-dependencies].load`; normal
`uv sync` workflows are unaffected. Request failures surface in locust's own
console table — the reporter measures latency, not correctness.

## What to test

Every task carries logging, edge-case handling, graceful error handling, and a
performance/accuracy review (architecture rule 10). Test:

- Happy path + edge cases (empty, missing, invalid).
- Error paths (404/409/422/503/500 JSON bodies).
- Pooling limits are asserted (architecture rule 4).

## CI

See [CI_CD_SETUP.md](CI_CD_SETUP.md).
