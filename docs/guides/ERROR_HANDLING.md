# Error handling

One contract for every failure a generated service can return, log or retry.
The mechanics live in `libs/`; this guide states the rules and points at the
code that enforces them.

## Error taxonomy

Every error a scaffold component raises subclasses `ScaffoldError`
(`libs/scaffold-core/src/scaffold_core/errors.py`). The base carries the HTTP
status the service maps it to (API conventions) and prefixes messages with the owning
component, so a `[pooling] ...` line names itself in any log.

| Class                     | Component  | HTTP status | Raised when                                                    |
| ------------------------- | ---------- | ----------- | -------------------------------------------------------------- |
| `ScaffoldError`           | caller-set | 500         | Base class; carries the status mapping                         |
| `ConfigError`             | config     | 500         | Configuration or secrets could not be loaded                   |
| `PoolConfigError`         | pooling    | 500         | A connection pool was configured with an invalid limit         |
| `ServiceUnavailableError` | service    | 503         | A backing service (db, cache, queue, secrets, logging) is down |

Rules:

- Subclass `ScaffoldError` and set `http_status`; never let a bare `Exception`
  cross a service boundary.
- The `component` tag is part of the message contract; pass it whenever the
  raising code is not the default owner.

## Problem details

Every error response is `application/problem+json` (RFC 9457, API conventions), built
by `problem_response` in `libs/scaffold-service/src/scaffold_service/problems.py`:

- Members: `type` (default `about:blank`), `title`, `status`, optional `detail`
  and `instance`, plus the `correlation_id` extension member that binds the
  reply to one request.
- `detail` stays generic (`a platform error occurred`); the occurrence-specific
  explanation belongs in the log, not in the response.
- `instance` is the request path.
- The `Problem` model is documented once, and `install_problem_openapi`
  (`openapi_problems.py`) rewrites the generated schema so every error shows
  these members in OpenAPI.

`create_service_app` installs handlers for `ScaffoldError`, both idempotency
errors (409 while one is in progress, 422 when the key is reused with a
different body), `StarletteHTTPException`, and `RequestValidationError` (422
with an `errors` extension), so no route leaks a non-problem response. Tests:
`libs/scaffold-service/tests/test_app_errors.py` and
`test_openapi_problem_schema.py`.

## Retries and timeouts

Outbound calls go through `HttpClient`
(`libs/scaffold-http/src/scaffold_http/client.py`):

- Timeouts are per phase: `connect_timeout` 5 s and an overall 30 s by
  default, with enforced pool limits (`max_connections`, keep-alive capped
  at 20).
- Retries apply to idempotent methods only (`GET`, `HEAD`, `PUT`, `DELETE`),
  on transport errors and on 502/503/504 responses.
- The delay before retry n is a full-jitter draw in
  `[0, min(backoff_cap, backoff_base * 2**(n-1))]`; defaults are 2 retries,
  base 0.1 s, cap 2 s.
- Every call forwards the current correlation id as `X-Correlation-ID`.

Rules: never retry a non-idempotent method; a retried call must be safe to
repeat — the method whitelist is what makes that true; keep `max_retries`
within a bound the target can absorb.

## Degradation

The platform degrades visibly or fails fast; it never fakes success.

- **Logs.** The Loki handler buffers in a bounded queue; when the queue is
  full, records are dropped and counted, and `log_records_dropped_total` on
  `/metrics` exposes the rate. Shipping behind is observable, not silent.
- **Secrets.** An unreachable OpenBao overlay is a refusal to start, never a
  silent fallback to environment values (`scaffold_service/settings.py`).
- **Queue consumers.** The runner owns the connection, the bounded consumer,
  signal handling and the graceful stop
  (`libs/scaffold-queue/src/scaffold_queue/worker.py`).
- **Users.** A degraded dependency surfaces as a 503 problem response carrying
  the correlation id, so support can trace exactly one request.

## Logging

Services call `configure_logging` once at startup with their service label
(`libs/scaffold-service/src/scaffold_service/logging.py`): stderr always, Loki
when configured, handlers installed at most once per kind.

Every JSON record carries `time`, `level`, `logger`, `service`,
`correlation_id` and `message`; agent work adds `run_id` and `step_id`. Every
5xx problem response is logged once with `status`, `route` (the route
template) and `problem_type` as structured fields, asserted by
`uv run pytest libs/scaffold-service/tests/test_error_log_fields.py -q`.

Must not:

- carry secrets, tokens or credentials in any field (architecture rule 7; see
  [Security](./SECURITY.md));
- block the request path — logging is async and `emit` never performs IO
  (rule 6; [Coding standards](CODING_STANDARDS.md));
- bypass `configure_logging` with a second handler configuration or a second
  logging stack.

## See also

- [Troubleshooting](TROUBLESHOOTING.md) — operating a running stack.
- [Security](./SECURITY.md) — secret handling behind architecture rule 7.
- [Architecture](../architecture/ARCHITECTURE.md) — rules 6 and 7.
- API conventions — the problem-details decision.
