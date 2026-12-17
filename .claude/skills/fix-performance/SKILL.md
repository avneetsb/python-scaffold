---
name: fix-performance
description: Fix a slow endpoint, high memory use or a budget breach. Use when asked to "speed up X", "why is this endpoint slow", "reduce memory", "p95 breached the budget", or when a declared performance budget fails. Measures with make load-test and the dashboards before and after; changes one thing at a time.
---

# Fix a performance problem

## When to use

A request names slowness, memory growth, or a breached budget: an endpoint
p95/p99 over its declared budget, RSS climbing under load, or a measurement
from `make load-test` failing its budget check. A correctness bug goes to
fix-bug; an unmeasured suspicion goes to diagnose-failure first.

## Clarify

Confirm once, with a recommended default for each: the endpoint or workload in
scope, the budget it must meet (docs/PERFORMANCE.md), and whether a behaviour
change is allowed at all. An absent operator proceeds on the defaults; record
what was assumed in the bead notes (AGENTS.md rule).

## Steps

1. Measure first: `make load-test PROFILE=canary` against the live stack
   (`make up`, `make ps`), and read the Grafana dashboards (`make metrics`)
   for saturation. Quote the before numbers with the run timestamp.
2. State the budget being breached from docs/PERFORMANCE.md or TECH_STACK.md;
   a fix without a named budget is not verifiable.
3. Form one hypothesis and change one thing — pooling, query shape, payload,
   cache or concurrency. Impact analysis before editing a symbol (GitNexus).
4. Re-measure with the same profile and duration; compare against step 1 on
   p50/p95/p99 and the relevant resource gauge.
5. If the numbers did not move, revert the change and take the next
   hypothesis; never keep an unmeasured "improvement".

## Gates

- Before and after measurements recorded with profile, duration and run
  timestamp; the budget from step 2 named in both.
- `make check` green — a performance fix that breaks correctness is a defect.
- No new duplication: `pnpm exec jscpd --config .jscpd.json` clean.
- Characterization or integration tests for the touched path still pass.

## Done when

The committed change quotes its before and after numbers and the budget it
restores, the load artifacts are archived under the verification directory,
and any unexplained residual is recorded as a known limitation instead of
being left implicit.
