# Logging

How a service emits logs, how they reach Loki, and how to trace one request across
the stack. The platform view — the metric table, dashboards and alert rules — is
canonical in [Observability](OBSERVABILITY.md); error taxonomy and logging rules live
in [Error handling](ERROR_HANDLING.md).

## What a service sets up

A generated service's `create_app` calls `configure_logging(level=..., service=...)`
from `scaffold_service.logging` at startup, and `start_log_shipping()` from async
startup. That installs:

- a stderr handler — always, text or one JSON object per line (`json_format=True`);
- a `LokiHandler` when a non-empty `loki_url` is passed — asynchronous, labelled
  `{"job": "scaffold", "service": <service>}`.

The rendered template passes level and service only, so to ship a service's logs to
Loki, declare the URL and hand it over:

```python
loki_url: str = field(default="", metadata=env_field(env_str("LOKI_URL")))
# ...
configure_logging(level=settings.log_level, service="demo", loki_url=settings.loki_url)
```

`.env.example` documents `LOKI_URL` (local default `http://localhost:3100`).

## Why emit() never blocks

`LokiHandler` (`libs/scaffold-logging`) buffers records in a bounded queue (1000),
ships them in batches (100 records or every second) from a background task, and
drops-and-counts when the queue is full — logging can never block the request path or
crash the app. Drops surface as `log_records_dropped_total` on `/metrics`, and a
rising rate is what the `LogRecordsDropped` alert watches
([Observability](OBSERVABILITY.md)).

## Log record fields

The JSON formatter stamps every record with `time`, `level`, `logger`, `service` and
`correlation_id`, plus — when the emitting code passes them via `extra=` — `run_id`,
`step_id`, `status`, `route` and `problem_type`, alongside `message` and any
`exception`:

```python
logger = logging.getLogger("demo.api")
logger.info("item created", extra={"run_id": run_id, "status": "ok"})
```

Never log secret values, and route per-request detail to logs rather than metric
labels — unbounded label values are the cardinality blowup
[Observability](OBSERVABILITY.md) rules out.

## Trace one request

One correlation id follows a request everywhere: `scaffold_core.correlation` creates
and propagates it, the http client carries it on outbound calls, and the queue
producer and consumer stamp it on messages. To trace a single request, take its id
from the response or the first log line, open Grafana → Explore → Loki, and search
for that id — the matching records are the request's full path across services and
workers. `docker compose logs <svc>` covers container-level output when Loki is
unreachable (it is distroless: readiness is `/ready`).

## Levels

`LOG_LEVEL` (default `INFO`, documented in `.env.example`) sets the root level
through the service settings; per-deploy overrides live in `.env` or in the
orchestrator's environment ([Configuration](CONFIGURATION.md)).
