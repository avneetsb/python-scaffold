---
name: intake
description: Turn a one-line product idea into an accepted spec in docs/specs, after one batched question round with recommended defaults.
---

# Intake: idea to clarified spec

## When to use

Any one-line product idea that should become tracked work.

## Clarify

Ask every open question in one batch, each with a recommended default. Never ask them one at a time.

## Gates

`python3 scripts/verify_docs.py` passes for the written spec.

## Done when

The spec is in `docs/specs/` with status accepted, and the user has seen it.

Use when someone brings a one-line idea that should become work. The output is one file,
`docs/specs/<slug>.md`, written from the [spec template](../../../docs/templates/SPEC_TEMPLATE.md).

## Steps

1. **Reuse first.** Follow the [research-and-reuse skill](../research-and-reuse/SKILL.md). Check
   `docs/LIBS_INDEX.md`, the code, and `docs/` for an existing capability that already answers the
   idea. If one does, the spec says so and scopes the change to the gap.
2. **Ask once, in one batch.** List every open question at once, each with its recommended default.
   Do not ask them one at a time. Wait for one answer round.
3. **Apply defaults for gaps.** Any question left unanswered takes its recommended default. Record
   each default under "Open questions with defaults" so it can be overturned later.
4. **Derive NFR budgets.** Latency, throughput, cost, and security limits come from the outcomes.
   Each budget names the number and the measurement that proves it. A budget without a measurement is
   not a budget.
5. **Write the spec.** Create `docs/specs/<slug>.md`. The slug is kebab-case and matches the
   `Slug:` line. Every acceptance scenario is Given/When/Then, because `verify_docs` rejects
   specs without it.
6. **Mark it accepted** only when the user has seen the spec. Beads are created from accepted specs
   only.

## Constraints

- Never invent an acceptance scenario the user did not imply. If the idea does not support one,
  record the gap as an open question.
- One spec per idea. A second idea gets its own slug.

## Verification

Run `python3 scripts/check_skills.py` after editing this file. It must print `skills ok`. The
spec written by this skill must pass `python3 scripts/verify_docs.py`.
