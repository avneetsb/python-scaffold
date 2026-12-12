# Performance baseline

Measured numbers behind the budgets in `tests/load/budgets.json` (scaffold-ogp.5.3.6).
Each row comes from a real Locust run. Latency is per endpoint, in milliseconds.

## Workflow profile (`make load-test PROFILE=workflow`)

Run: 10 users, 60 s, local compose stack behind Traefik, `LLM_MODE=fake`.
Artifact: `/Users/avbindra/.agents/verification/load/20261212T020738Z/` (`report.json`, `summary.md`).

- host: http://localhost
- duration: 59.9s

| Endpoint                     | Count | Avg ms | p50 ms | p95 ms | p99 ms | Max ms |
| ---------------------------- | ----- | ------ | ------ | ------ | ------ | ------ |
| GET GET /workflows/runs      | 137   | 2467.2 | 2562.2 | 3488.4 | 3520.1 | 3536.8 |
| GET GET /workflows/runs/{id} | 265   | 7.1    | 6.0    | 15.5   | 25.1   | 33.0   |
| POST POST /workflows/runs    | 407   | 15.9   | 14.8   | 28.0   | 37.9   | 54.5   |
| AGGREGATE                    | 809   | 428.1  | 13.6   | 2942.4 | 3485.1 | 3536.8 |

## What the numbers say

- Creating a run (`POST /workflows/runs`) and reading one run (`GET /workflows/runs/{id}`) stay
  under 30 ms at p95.
- Listing runs (`GET /workflows/runs`) is the outlier: p95 about 3.5 s and it grows with history.
  The endpoint returns every run with no pagination. This is an open follow-up, not a budget
  breach, because no budget is set for it yet.
- Budgets: the only committed latency budget is `GET /api/health` p95 at most 100 ms
  (`tests/load/budgets.json`). The workflow profile has no budget yet.

## Follow-ups

- Paginate `GET /workflows/runs` and re-measure.
- Add a workflow p95 budget once the list endpoint is paginated.
