---
name: plan-from-spec
description: Decompose an accepted spec into atomic beads whose Definition of Done derives from its acceptance scenarios.
---

# Plan from spec

## When to use

An accepted spec in `docs/specs/` needs to become beads.

## Clarify

Confirm the spec is accepted. If it is not, stop and return to [intake](../intake/SKILL.md).

## Steps

Follow the numbered steps below: derive beads from each acceptance scenario, then write each Definition of Done.

## Gates

`python3 scripts/bead_lint.py --open` exits 0 after the beads are created.

## Done when

Every acceptance scenario maps to at least one bead whose Definition of Done is a command.

Use after a spec in [docs/specs](../../../docs/specs/README.md) is accepted. Each acceptance
scenario becomes one or more beads, and each bead's Definition of Done is a command that proves it.
The spec comes first (see the [intake skill](../intake/SKILL.md)); this skill never plans from an
unaccepted spec.

## Steps

1. **Read the spec.** Note each acceptance scenario, each NFR budget, and each open question with
   its default.
2. **Pick the DoD pattern.** Match each slice to a row in the table below. The DoD must be a
   command that exits non-zero on failure.
3. **Make beads atomic.** One bead proves one thing. A bead that needs two DoD commands is two beads.
4. **Link the scenarios.** Each bead's description names the scenario it serves, and each scenario is
   covered by at least one bead. Check this before creating the tree.
5. **Write the beads** from the [bead template](../../../docs/templates/BEAD_TEMPLATE.md). Every
   acceptance scenario is run at the end with `make accept SPEC=<slug>`.

## DoD pattern table

| Slice              | Definition of Done                                   |
| ------------------ | ---------------------------------------------------- |
| HTTP API           | an OpenAPI snapshot plus a test that checks it       |
| Service            | the service generator produces it and its tests pass |
| UI                 | a unit test suite plus an end-to-end test            |
| Performance budget | a load run asserting the NFR budget from the spec    |
| Migration          | a test that applies the migration up and down        |
| Documentation      | `python3 scripts/verify_docs.py` passes              |

## Rules

- A DoD that cannot fail is not a DoD. Confirm it fails before the change (red), then passes (green).
- Dependencies are recorded as bd edges, not prose.
- Do not create beads for work the spec puts in its non-goals.

## Verification

Run `python3 scripts/check_skills.py` after editing this file. It must print `skills ok`.
