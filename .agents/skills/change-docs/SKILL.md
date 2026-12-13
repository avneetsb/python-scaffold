---
name: change-docs
description: Make a documentation-only change or record a decision (ADR, guide, README, runbook). Use when asked to "update the docs", "document X", "write an ADR", "record a decision", or to fix stale or incorrect documentation.
---

# Change documentation

## When to use

A change touches only documentation: a guide, the README, a runbook, or an ADR that records a decision.
Trigger phrases include "update the docs", "document this", "write an ADR", "record the decision", and
"the docs are wrong about X".

## Clarify

Confirm whether this is a new decision (write an ADR) or a correction to existing documentation (edit the
page in place). If the audience is unclear, ask once: contributors and agents read `AGENTS.md` and the
skills, while people read `docs/guides`.

## Steps

1. Find the existing page first. Search `docs/` and the skills before creating a new page, so one fact
   has one home.
2. For a decision, record it as an ADR under `docs/adr/` using the ADR template, and link it from the
   relevant guide. Do not rewrite a past ADR; supersede it with a new one.
3. For a correction, edit the page where the fact lives and remove the stale statement rather than adding
   a note beside it.
4. Every command, path, or Makefile target you name must exist. Check them against the repo, not from memory.
5. Keep the prose short. Link to the canonical page instead of repeating a fact in a second place.

## Gates

- `python3 scripts/check_doc_refs.py` passes: every Makefile target and `scripts/` path named in a document exists.
- `python3 scripts/verify_docs.py` passes: internal links and the documentation structure are intact.
- `python3 scripts/check_skills.py` passes if this skill changed.

## Done when

The fact has one canonical home, every reference in the changed text resolves, both doc gates pass, and
the commit names the page or ADR it changed.
