# Spike: does agent memory / retrieval need a vector store now?

- **Bead:** scaffold-ogp.1.1.7 (spike, P3)
- **Decision:** defer

## Question

Agent memory and retrieval may need embedding search. Should pgvector be
added to the governed Postgres now, or deferred until a feature needs it?

## Evidence

1. **Image availability (measured 2026-12-12).** The pinned image
   `timescale/timescaledb:2.32.2-pg16-oss` was probed with
   `docker run --rm --entrypoint sh ... pg_config --sharedir`. The output
   includes `vector.control` (`default_version = '0.8.7'`,
   `module_pathname = '$libdir/vector'`) and `vector.so` in the pkglibdir.
   pgvector is therefore available in the current database image without
   changing the image.
2. **One-DB rule.** ARCHITECTURE.md rule 1 and TECH_STACK.md "One component per
   function" fix one database. Enabling pgvector inside the existing Postgres
   adds an extension, not a component, so it does not break the rule.
3. **No consumer yet.** The agent runtime (phase 3, scaffold-ogp.4.x) is not
   built. The run/event store (ADR-0008) is relational and needs no vector
   index. No code path in the repo requires embeddings today.

## Options

- **(A) Adopt now:** add `CREATE EXTENSION vector` to
  `infra/docker/postgres-init.sql` and a schema column. Cost: a schema and an
  extension to govern before any retrieval workload exists, and an unmeasured
  index choice (ivfflat vs hnsw).
- **(B) Defer:** keep the database unchanged. Revisit when a retrieval
  requirement exists. Cost: a later migration if retrieval is added.

## Decision

decision: defer

Rationale: the extension is available in the pinned image, so deferral is a
scheduling choice, not a capability gap. Adding a vector schema before a
retrieval consumer exists would be speculative. Option B keeps the first
slice smaller.

## Trigger to revisit

Adopt pgvector (via an ADR superseding this note) when any of these holds:

- a phase-3 bead needs semantic recall over run history or memory, or
- retrieval latency or recall is measured as the blocker for an agent task.

## Verification

```text
docker run --rm --entrypoint sh timescale/timescaledb:2.32.2-pg16-oss \
  -c 'ls "$(pg_config --sharedir)/extension" | grep -E "^vector.control|^vector--"'
```
