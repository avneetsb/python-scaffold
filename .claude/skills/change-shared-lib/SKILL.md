---
name: change-shared-lib
description: Change code two services need, or the public API of a shared lib. Use when asked to "move this into a lib", "extract a shared helper", "change the lib public API" or "both services need X". Create new libs per docs/guides/EXTENDING.md; consumers must never keep copies.
---

# Change a shared library

## When to use

The request puts code on the path of two services (extract a shared helper),
or changes the public API of an existing lib under `libs/`. A brand-new
service goes to scaffold-new-work; a feature inside one service goes to
add-feature.

## Clarify

Confirm once, with a recommended default for each: which lib owns the code,
who consumes it, and whether this adds to a public API or breaks an existing
one. An absent operator proceeds on the defaults; record what was assumed in
the bead notes.

## Steps

1. Find the owning lib first: the generated reference at docs/LIBS_INDEX.md
   and its per-lib pages under docs/libs/ list every public name. Reuse
   before writing; the research-and-reuse skill covers the search.
2. Move the code into the owning lib behind its public API: implementation
   in `libs/<lib>/src`, exported through the package `__all__` so consumers
   import the lib and never its internals. No IO at import time
   (docs/guides/EXTENDING.md).
3. Switch every consumer to the lib import and delete the local copies — a
   service that keeps its own copy fails the reuse rule.
4. Regenerate the lib reference in the same change:
   `python3 scripts/gen_libs_index.py` rewrites docs/LIBS_INDEX.md and
   docs/libs/.
5. Run the import contracts: `uv run lint-imports` keeps the architecture
   layers honest after the move.

## Gates

- The tests for the changed lib cover the new public API and pass;
  `make check` is green for the workspace.
- `uv run lint-imports` passes — the architecture contracts still hold.
- `make template-canary` passes — a generated all-features service builds
  and tests green against the changed libs.
- No consumer keeps a copy of the moved code, and the lib reference was
  regenerated in the same change.
- `python3 scripts/check_skills.py` prints `skills ok` after any skill edit.

## Done when

The lib change and every consumer switch are committed with the bead id, the
docs/libs reference pages were regenerated in that same commit, and no
service directory holds a copy of the moved code.
