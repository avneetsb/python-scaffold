# Performance tuning

How to tune a generated service without breaking correctness. The budgets this
guide tunes against live in [docs/PERFORMANCE.md](../PERFORMANCE.md); anything
not measured under a declared profile stays unmeasured.

## Pools

Every pooled factory takes an explicit `PoolConfig` from `libs/scaffold-core`:
`create_pooled_engine`, `RedisCache.from_url` and `create_pooled_client` carry
`max_size`, `max_overflow` and `timeout`. Implicit or driver-default pooling is
a defect (architecture rule 4), and `tests/pool_budget.py` keeps the per-service
replica budget honest against the reserved connections. Watch pool saturation on
the dashboards (`make metrics`) before resizing anything.

## Async

The request path is fully async I/O end to end: handlers await database, cache,
queue and HTTP calls, and nothing blocks the event loop. Logging ships through
the background Loki batcher, so log emission never sits on a handler's path;
queue publishing is fire-and-forget against a durable stream while consumers
bound concurrency with `max_workers`. A sync call inside an async handler is a
latency bug for every other in-flight request.

## Caching

Cache-aside is the only pattern: `Cache.get_json` / `Cache.set_json` keep
repeated hot reads off the database for one TTL. A missing cache resource is a
refusal (503 problem details), never a silent fallback — a cache outage must be
visible, not absorbed into stale correctness.

## Lists

List endpoints paginate by keyset (API conventions): bounded pages with a stable
cursor, never OFFSET over large tables. Error responses advertise
`application/problem+json` and respect the limit bounds; the
`check_api_conventions` gate fails a list endpoint that drifts from this shape.

## Load tests

Bring the stack up (`make up`, `make ps`), then run
`make load-test PROFILE=canary`, which drives `tests/load/locustfile_canary.py`
and compares nearest-rank p50/p95/p99 against the committed budgets in
`tests/load/budget.py`. Artifacts land under the verification directory; quote
before and after numbers with their run timestamp. Read saturation on the
dashboards (`make metrics`) during the run so a budget breach names its cause.

## Memory

Compose pins per-class memory limits (`deployment.resources.limits.memory`), and
every long-lived collection in libs has a declared bound: see the bounded-memory
audit ([docs/perf/bounded-memory-audit.md](../perf/bounded-memory-audit.md)) and
the RSS/allocator baseline ([docs/perf/memory-baseline.md](../perf/memory-baseline.md)).
Adding a new long-lived collection means updating the audit in the same change;
the memory-limit gates stay green only while every collection stays bounded.
