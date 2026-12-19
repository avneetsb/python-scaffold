# Agentic architecture: runs, steps, events, budgets, streaming

This document describes how an agent run moves through the platform, and the invariants each part
must keep. Each invariant names the code that enforces it and the decision record behind it.

## Flow

```mermaid
flowchart LR
  client([client]) -->|POST /runs| api[run API (agent feature)]
  api --> log[(run event log, append-only)]
  api -->|step.requested| js[[NATS JetStream]]
  js --> disp[StepDispatcher: claim, run, record]
  disp --> budget{budget guard}
  budget -->|within limits| step[step: LLM / tools]
  budget -->|exceeded| stop[run.failed]
  step --> log
  disp -->|exhausted deliveries| dlq[[DLQ subject]]
  dlq --> stop
  log -->|GET /runs/id/events SSE| client
```

## Invariants

1. **A run's log is append-only and ordered.** The first event of every run is `run.created`, and
   every event's sequence number is exactly one more than its predecessor. Stored events are never
   mutated. Enforced by `EventLog.append` in `libs/scaffold-agent/src/scaffold_agent/events.py`, and
   property-tested in `tests/test_property_suites.py`. See the observability design (the run store is the trace).

2. **Steps are delivered at least once and handled idempotently.** A step already recorded as
   succeeded is acknowledged without running again. A step held by another worker is left to that
   worker. A transient failure releases the claim so a redelivery can retry it. Enforced in
   `libs/scaffold-agent/src/scaffold_agent/dispatch.py`. See the workflow design (in-house Postgres plus
   JetStream workflow engine).

3. **A message that exhausts its deliveries is dead-lettered, never dropped.** The DLQ handler marks
   the run failed and does not resubmit the step. Enforced in `dispatch.py` (`dead_letter_handler`).

4. **Budgets stop a run before the next step starts.** Steps, tokens, cost and wall-clock are
   limited per run. The executor calls the budget guard before it claims each step, so a breach ends
   the run before more work is done. A workflow's budget overrides the global default field by
   field. Enforced in `libs/scaffold-agent/src/scaffold_agent/budget.py`. See the LLM client design (the LLM
   gateway is a thin client, so the budget is enforced here, not by the provider).

5. **Streams replay from the last event and end on a terminal event.** A client resumes from the
   `Last-Event-ID` it saw, and the stream closes after `run.succeeded`, `run.failed` or
   `run.cancelled`. Enforced in `libs/scaffold-agent/src/scaffold_agent/http.py`
   (`stream_events`, served under the `/runs` router).

6. **Request spikes and run cost are bounded separately.** Traefik can bound abusive or spiky
   traffic at the edge with its `ratelimit` middleware, applied per router through labels in a
   service's `compose.yml` (the pattern pinned at: an average of 20 requests
   per second with a burst of 40); no service ships with it by default. The run budget guard
   (invariant 4) bounds model cost per run (steps, tokens, wall-clock). The two caps are
   independent: a rate-limited request never starts a run, and a run can exhaust its budget even
   at a low request rate.
7. **Production exposes only what it must.** Data services publish no host ports, containers are
   read-only with dropped capabilities, and the API key guards domain routes. See the deployment design (single-host
   Compose prod, TLS and API key) and `docker-compose.prod.yml`.

## Related records

- [RFC process](../rfc/RFC.md): every decision, including the LLM client design (LLM gateway), the workflow design (workflow
  engine), the observability design (observability) and the deployment design (web deployment).
- [Architecture overview](ARCHITECTURE.md) and [repository structure](REPO_STRUCTURE.md).

[Back to the documentation hub](../README.md)
