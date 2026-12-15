# Bounded-memory audit

Every long-lived collection shipped in `libs/*/src`, its bound, and the mechanism
that enforces it. Audited 2026-12-15 under scaffold-7xi.6.3 (P5: Memory overhead);
each unbounded surface carries a follow-up bead under the same phase.

## Method

Swept all ten libraries for module-level assignments, instance assignments,
annotated fields, and `default_factory` collection fields, then read every hit in
context. Test doubles, request-scoped locals, and server-side state are excluded
and named under _Out of scope_.

## Bounded collections

| Collection          | Location                                                               | Owner               | Bound                                                                          |
| ------------------- | ---------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------ |
| `_rpm` / `_tpm`     | `libs/scaffold-agent/src/scaffold_agent/limiter.py:33,64`              | `Limiter`           | Two fixed floats refilled by the clock; no per-key registry exists             |
| `_locks`            | `libs/scaffold-cache/src/scaffold_cache/cache.py:23`                   | single-flight locks | `weakref.WeakValueDictionary`: entries vanish when their lock is released      |
| `_ids`              | `libs/scaffold-queue/src/scaffold_queue/consumer.py:53`                | `InMemorySeenStore` | `max_size=100_000`; evicts the oldest id past the cap                          |
| `_tasks`            | `libs/scaffold-queue/src/scaffold_queue/consumer.py:118`               | `EventConsumer`     | In-flight handlers only; done-callback discards, `max_workers` semaphore caps  |
| log buffer queue    | `libs/scaffold-logging/src/scaffold_logging/handler.py:21,33`          | `LokiHandler`       | `queue_maxsize=1000`; overflow drops are counted (`log_records_dropped_total`) |
| `TRANSITIONS`       | `libs/scaffold-agent/src/scaffold_agent/state_machine.py:28`           | module table        | Static over a finite state enum; never mutated                                 |
| `NAMING_CONVENTION` | `libs/scaffold-db/src/scaffold_db/base.py:13`                          | module table        | Static metadata map; never mutated                                             |
| `_specs`            | `libs/scaffold-agent/src/scaffold_agent/tools.py:55`, `workflow.py:42` | registries          | Written only at registration (`tools.py:60`, `workflow.py:72`)                 |
| `outputs`           | `libs/scaffold-agent/src/scaffold_agent/executor.py:42`                | step spec dataclass | `default_factory=dict` on registration-time objects                            |

External state that would otherwise be in-process memory: idempotency records live
in the Redis cache under a TTL (`libs/scaffold-service/src/scaffold_service/idempotency.py:7`);
the SQL run store (`store_sql.py`) defers growth to database retention.

## Unbounded collections

Unbounded: InMemoryRunStore maps — store.py:47-50 (scaffold-agent). Follow-up scaffold-7xi.6.8.

`_logs`, `_claims`, `_done`, `_inputs` grow for the process lifetime with no cap,
eviction or TTL. The class ships as the RunStore protocol implementation; no
production instantiation was found outside tests during the audit.

Unbounded: EventLog._events — events.py:155 (scaffold-agent). Follow-up scaffold-7xi.6.6.

Append-only list with seq validation but no rotation or cap; a long-running or
retry-heavy run accumulates events indefinitely.

Unbounded: RunFanout.follow live queue — fanout.py:47 (scaffold-agent). Follow-up scaffold-7xi.6.5.

`asyncio.Queue()` without maxsize; the bus callback `put_nowait`s faster than a
stalled follower drains. The store gap-fill path makes drop-on-full safe.

## Out of scope

- Testing doubles: `libs/scaffold-agent/src/scaffold_agent/testing.py` and
  `libs/scaffold-service/src/scaffold_service/pytest_kit.py` — test-session lifecycle.
- Request-scoped locals: the `done` sets in `scaffold_agent/http.py` and working lists
  in `executor.py` die with the request.
- Server-side state: NATS stream retention, Redis TTLs, Postgres retention, Loki batching.
