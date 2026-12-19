# Events and queues

Asynchronous work runs on NATS JetStream: one broker, one event stream by default,
at-least-once consumers with bounded retries, and a dead-letter stream by construction.
Workflow-level runs, steps and their events are the agent layer's concern:
[Agentic architecture](../architecture/AGENTIC_ARCHITECTURE.md).

## The broker

The `nats` container runs JetStream (`-js`) with file storage in the `nats_data`
volume (`-sd /data`) and monitoring on :8222; clients connect on :4222 — `NATS_URL`
is `nats://nats:4222` inside the compose network, `nats://localhost:4222` from the
host. `.env.example` lists `NATS_STREAM`, but the stream a generated service uses is
declared in code (`events.py`), so change it there, not in the environment.

## Generating the pieces

```bash
make new-service name=demo features=queue,worker
```

- `queue` renders `src/<pkg>/events.py`: `build_producer(nc)` binds the JetStream
  connection to the stream (default name `events`).
- `worker` renders `src/<pkg>/worker.py` — one handler function plus `run_worker` —
  and a `<service>-worker` container running `python -m <pkg>.worker`.

## Publishing

`EventProducer` (`libs/scaffold-queue`) publishes JSON to JetStream subjects and
returns the stream sequence number. `ensure_stream()` is idempotent: it creates the
event stream (`events`, subjects `events.>`) and the dead-letter stream (`events-dlq`,
subject `dlq.events`) when missing. A correlation id in context is stamped on the
message automatically, so a producer and its consumers share one trace.

## Consuming

`EventConsumer` subscribes a durable consumer to a subject filter (default `events.>`)
and dispatches to a bounded worker pool (`QUEUE_CONSUMER_WORKERS`, default 4):

- ack only after the handler returns;
- a handler exception naks with backoff (1, 2, 5, 10, 30 seconds);
- after `max_deliver` (default 5) attempts the message is published to `dlq.events`
  with `error` and `deliveries` headers, then terminated — poison messages never
  redeliver forever;
- optional dedupe via a `SeenStore`; `InMemorySeenStore` is bounded (100k ids) and
  per-process — a restart forgets ids, so use a shared store for multi-replica dedup.

`run_worker` provisions the stream before consuming (a cold-started stack has no
stream yet), handles SIGINT/SIGTERM, and drains in-flight handlers on stop.

## Designing a new event

1. Choose a subject under the stream's namespace (for example `items.created`).
2. Declare it where the producer is built (`events.py`); publish and consume in the
   same change.
3. Make the handler idempotent: delivery is at-least-once, so retries are normal.
4. Pool sizes and retry limits are configured, never implicit — state them in the
   settings declaration.

## Inspecting a running stack

- **NATS monitoring:** `http://localhost:8222` — stream info, consumer lag and
  per-subject rates.
- **Backlog gauge:** `queue_consumer_pending` on the service `/metrics`, refreshed on
  a bounded interval; `ConsumerBacklogHigh` alerts above 1000 pending for 10 minutes
  ([Observability](OBSERVABILITY.md)).
- **Dead letters:** the `dlq.events` subject via monitoring; agent-run dead letters
  have their own metric (`agent_dlq_depth`) — [Agentic architecture](../architecture/AGENTIC_ARCHITECTURE.md).
