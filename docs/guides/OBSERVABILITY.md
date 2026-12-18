# Observability

How the platform emits, exposes, visualises and acts on telemetry: the metrics the libraries
produce, how to add one without blowing up label cardinality, the provisioned dashboard and alert
rules, structured logs in Loki, and how a correlation id follows a request across hops. Budgets and
measured baselines live in [docs/PERFORMANCE.md](../PERFORMANCE.md); memory bounds for long-lived
collections live in [docs/perf/bounded-memory-audit.md](../perf/bounded-memory-audit.md).

## Metrics

Every metric below is defined in exactly one module and scraped from the service `/metrics` path
registered by `create_service_app`:

| Metric                          | Labels                      | Owner                                                   |
| ------------------------------- | --------------------------- | ------------------------------------------------------- |
| `http_requests_total`           | `method`, `route`, `status` | `libs/scaffold-service/src/scaffold_service/metrics.py` |
| `http_request_duration_seconds` | `method`, `route`           | `libs/scaffold-service/src/scaffold_service/metrics.py` |
| `agent_llm_tokens_total`        | `direction`                 | `libs/scaffold-agent/src/scaffold_agent/metrics.py`     |
| `agent_llm_latency_seconds`     | —                           | `libs/scaffold-agent/src/scaffold_agent/metrics.py`     |
| `agent_step_duration_seconds`   | `step`                      | `libs/scaffold-agent/src/scaffold_agent/metrics.py`     |
| `agent_run_outcomes_total`      | `workflow`, `outcome`       | `libs/scaffold-agent/src/scaffold_agent/metrics.py`     |
| `agent_dlq_depth`               | —                           | `libs/scaffold-agent/src/scaffold_agent/metrics.py`     |
| `db_pool_checked_out`           | —                           | `libs/scaffold-db/src/scaffold_db/metrics.py`           |
| `db_pool_size`                  | —                           | `libs/scaffold-db/src/scaffold_db/metrics.py`           |
| `queue_consumer_pending`        | `consumer`                  | `libs/scaffold-queue/src/scaffold_queue/consumer.py`    |
| `log_records_dropped_total`     | —                           | `libs/scaffold-service/src/scaffold_service/logging.py` |
| `process_memory_limit_bytes`    | —                           | `libs/scaffold-service/src/scaffold_service/metrics.py` |

Per-library API pages are indexed in [docs/LIBS_INDEX.md](../LIBS_INDEX.md). Run `make metrics`
for the Prometheus and Grafana URLs of the running stack.

## Adding a metric

1. Define the collector in the module that owns the component (see the table above for the
   one-place convention); register it once at module import, like the existing collectors.
2. Keep the label set bounded. Never put a run id, correlation id, user input or any unbounded
   string into labels — that is the cardinality blowup this rule exists to prevent. Route
   per-request detail to logs (with the correlation id) instead of to labels.
3. Add a test that reads the value back from the Prometheus registry, mirroring
   `libs/scaffold-db/tests/test_pool_metrics.py` or
   `libs/scaffold-queue/tests/test_consumer_pending_metric.py`.
4. Touch `infra/prometheus/rules.yml` only when an alert actually consumes the metric; the rule
   header contract is that every expression names a metric that exists in code.
5. Run the verification battery (`make verify`) before committing; the coverage ratchet requires
   the new collector's test.

## Dashboards

The service RED dashboard is provisioned from
`infra/grafana/provisioning/dashboards/service-red.json` (rate, errors, duration plus the
saturation panels added in scaffold-7xi.5.5). Edit the JSON in place — do not hand-build panels in
the UI — then bring the stack up with `make up` so Grafana re-provisions, and confirm services are
healthy with `make ps`. Every panel expression must reference a metric from the table above or a
recording rule in `infra/prometheus/rules.yml`.

## Alerts

Alert rules live in `infra/prometheus/rules.yml` (group `scaffold-platform`: dead-letter depth,
service p95 over budget, and companions). The file header states the contract: every expression
names metrics that exist in code. Rule semantics are covered by
`infra/prometheus/tests/rules_test.yml` and the provisioning guard
`uv run pytest tests/test_alert_provisioning.py -q`. Grafana-side delivery (contact points and
notification policies) is provisioned under `infra/grafana/provisioning/alerting/`. Availability
SLO burn-rate alerts are provisioned (scaffold-7xi.5.9): `SloBurnRateFast` pages at burn > 14.4 in
the 1h and 5m windows and `SloBurnRateSlow` tickets at burn > 6 in the 6h and 1h windows, keyed by
the service label; the SLO target and budgets live in docs/PERFORMANCE.md.

Saturation alerts (scaffold-7xi.5.6) guard the bounded resources: `DbPoolSaturated` warns when
checked-out connections hold above 90% of `db_pool_size` for 5m, `ConsumerBacklogHigh` warns
when a durable consumer holds above 1000 pending messages for 10m, `LogRecordsDropped` warns on
any rising `log_records_dropped_total` rate for 5m, and `MemoryNearLimit` raises critical when
RSS holds above 90% of `process_memory_limit_bytes` — the cgroup limit the compose deploy
resources set — for 5m. A process without a container limit exports 0 and is excluded, so host
runs stay silent.

## Logs

Services log structured records through `libs/scaffold-service/src/scaffold_service/logging.py`;
Loki collects them in the local stack. When the logging pipeline cannot keep up, drops are counted
in `log_records_dropped_total` rather than blocking the request path — a rising counter is a signal
to investigate, not noise to ignore. Common failure modes and fixes are in
[docs/guides/TROUBLESHOOTING.md](TROUBLESHOOTING.md).

The setup, shipping and tracing how-to is [Logging](LOGGING.md).

## Correlation

One correlation id attaches to a request and follows it everywhere: `libs/scaffold-core/src/scaffold_core/correlation.py`
creates and propagates it, `libs/scaffold-http/src/scaffold_http/client.py` carries it on outbound
calls, and the queue producer and consumer stamp it on messages, so a workflow step and its
published event share one id. The logging formatter includes it on every record. To trace a single
request, take its correlation id from the response or the first log line and search Loki for that
id; the matching records are the request's full path across services. Step-by-step: [Logging](LOGGING.md).
