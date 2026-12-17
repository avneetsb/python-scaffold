---
name: research-and-reuse
description: Before writing new code, find and cite what already exists in this repo, then budget any external research.
---

# Research and reuse

## When to use

Before creating a helper, module or dependency, and before any external research.

## Clarify

If the need is unclear, ask one batched question with a recommended default before searching.

## Steps

Work through the search order below, stopping at the first source that already answers the need.

## Gates

Every external claim carries a URL and a quote from this session's fetch output (see citation rules below).
The duplication gate stays green: `pnpm exec jscpd --config .jscpd.json` is part of the
battery, and a reuse finding that duplicates existing logic fails it.

## Done when

The search is recorded: the existing helper was found and reused, or its absence was confirmed at the paths checked.

Use this before creating a helper, module, or dependency. The goal is to reuse what exists.

## Search order

1. **Shared libraries index.** Read `docs/LIBS_INDEX.md`. It is generated from each lib's
   public names, so a hit there is a real, importable helper. Regenerate it with
   `python3 scripts/gen_libs_index.py` if you changed a lib's public surface.
2. **Code graph.** Search the repository for the concept or symbol before writing a new one. Use
   the code-intelligence tools the repo provides (`make` targets and their scripts are listed in
   the [Definition of Done catalog](../../../docs/guides/DEFINITION_OF_DONE.md)).
3. **Documentation.** Check `docs/` (start at [docs/README.md](../../../docs/README.md)) for the
   decision, pattern, or runbook that already covers the work.
4. **Only then** write new code, and say which of the above you checked and found empty.

## Citation rules

- Every reuse claim cites a path and line, for example `libs/scaffold-http/src/scaffold_http/client.py:45`.
- A claim that a helper does not exist must name the search you ran that found nothing.
- Do not cite a helper you have not opened in this turn.

## Fetch budget (external research only)

- Default budget: at most 8 fetch or search calls per sub-goal, written on the bead before starting.
- Two repeated fetches of the same URL stop further fetching; synthesise from what you have.
- When the budget is spent, report a named knowledge gap instead of searching further.

## Verification

Run `python3 scripts/check_skills.py` after editing this file. It must print `skills ok`.
