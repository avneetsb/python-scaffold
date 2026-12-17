---
name: refactor
description: Refactor or clean up code without changing behaviour. Use when asked to "refactor X", "clean this up", "restructure safely", "rename or extract without changing behaviour", or when a change must preserve observable behaviour. Pins behaviour with characterization tests and the duplication gate before any edit.
---

# Behaviour-preserving refactor

## When to use

The request improves structure — rename, extract, move, split, dedupe — and must
not change observable behaviour. A bug fix belongs to fix-bug; code that moves
into a shared lib follows change-shared-lib, which owns the move mechanics.

## Clarify

Confirm once, with a recommended default for each: which surfaces are the
observable contract (public names, status codes, payloads, logs, metrics), and
whether the change may touch them at all. An absent operator proceeds on the
defaults; record what was assumed in the bead notes (AGENTS.md rule).

## Steps

1. Pin behaviour first: write characterization tests around the code as it is
   now and run them green before editing (docs/guides/TESTING.md).
2. Run impact analysis before editing any symbol — GitNexus `impact` upstream
   (or the graph query tools); report callers and risk. Never substitute grep
   for the graph (AGENTS.md).
3. Move duplicated logic into the owning lib instead of copying it, so no two
   call sites drift; change-shared-lib owns the move mechanics.
4. Rename with the graph rename tool, never find-and-replace
   (gitnexus-refactoring skill).
5. Prove the result: characterization tests green, `make check` green, and the
   duplication gate `pnpm exec jscpd --config .jscpd.json` (the `dup` stage of
   `scripts/verify_all.sh`) reports no new duplication.

## Gates

- Characterization tests were written before the first edit and pass after it.
- `make check` is green for the workspace (lint, format, types, tests).
- The duplication gate passes: `pnpm exec jscpd --config .jscpd.json`.
- Graph change detection (`detect_changes`) was reviewed before committing.
- `python3 scripts/check_skills.py` prints `skills ok` after any skill edit.

## Done when

The refactor is committed with the bead id, the characterization-test and
duplication-gate output are quoted in the close comment, and no public
behaviour changed — any intended behaviour change belongs to a bug or feature
bead, not this one.
