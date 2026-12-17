# Performance baseline

Measured numbers behind the budgets in `tests/load/budgets.json` (scaffold-ogp.5.3.6).
Each row comes from a real Locust run. Latency is per endpoint, in milliseconds.

## Workflow profile (historical, pre-harvest)

Measured 2026-12-12 against the run-API service then under `services/`; that
service and its load profile were removed with the sample harvest (P8). Kept as
the latency baseline for the generated-service shape.

Run: 10 users, 60 s, local compose stack behind Traefik, `LLM_MODE=fake`.
Note on timestamps: the artifact directory is stamped when the run starts; the report header is stamped when the test stops, so the two
differ by the run length. Run parameters: `LOAD_USERS` defaults to 10 and `LOAD_DURATION` to 60s in `scripts/load-test.sh`; `LLM_MODE: fake`
is set for the API and the worker in the service's compose environment.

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
- Budgets: `tests/load/budgets.json` carries the re-targeted health-class budget
  (`GET /canary-svc/ping`, p95 at most 100 ms — the canary profile's ping route; the
  pre-harvest `GET /api/health` entry it replaces measured 8.2 ms). Measured budgets for
  the generated service's list, create and runs-list routes land with scaffold-7xi.3.3.

## Availability SLO (scaffold-7xi.5.9)

Target: **99.5% availability per month per service** (error budget 0.005 of monthly requests),
measured from the `http_requests_total` 5xx ratio keyed by the `service` label that file_sd target
metadata provides. Burn-rate recording rules (`infra/prometheus/rules.yml`, group `slo-budget`)
compute per-service budget burn over 5m/1h/6h windows; `SloBurnRateFast` pages at burn > 14.4 in
both the 1h and 5m windows (2% of budget in one hour), `SloBurnRateSlow` tickets at burn > 6 in
both the 6h and 1h windows (5% of budget in six hours). Zero-traffic services yield no results
rather than false alerts.

## Scale-out evidence: two service replicas

Run pre-harvest against the sample service then in `services/`: `make load-test`
after `docker compose up -d --scale <service>=2 --wait`, behind Traefik, 899
requests, zero failures. Artifact:
`/Users/avbindra/.agents/verification/load/20261211T223210Z/` (`report.json`, `summary.md`).

| Endpoint                          | Count | Avg ms | p50 ms | p95 ms | p99 ms | Max ms |
| --------------------------------- | ----- | ------ | ------ | ------ | ------ | ------ |
| GET /api/health (GET)             | 214   | 4.8    | 4.6    | 8.2    | 11.4   | 14.5   |
| GET /api/items (GET, cache-aside) | 303   | 4.5    | 4.2    | 8.8    | 11.9   | 16.6   |
| POST /api/events (POST)           | 157   | 4.0    | 3.6    | 7.1    | 13.9   | 21.0   |
| POST /api/items (POST)            | 84    | 8.7    | 9.3    | 12.1   | 19.6   | 19.6   |
| POST /api/metrics/samples (POST)  | 141   | 7.6    | 7.8    | 11.5   | 12.5   | 19.4   |
| AGGREGATE                         | 899   | 5.4    | 4.7    | 10.8   | 13.8   | 21.0   |

Caveat recorded at closure of scaffold-ogp.5.3.3: the scale command recreated both replicas
during that run, so the run includes an outage window. The replica count was confirmed healthy
afterwards (two replica JSON lines). A clean rerun without the recreate is an open follow-up.
