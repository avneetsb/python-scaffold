---
name: add-ui-screen
description: Add a new screen or component in ui-app. Use when asked to "add a screen", "new page in the UI", "show X in the frontend", or when a service capability needs a user-facing view. Builds from design-system components, calls services only through the generated typed client, and keeps accessibility and bundle-size checks green.
---

# Add a UI screen

## When to use

The request puts a new view, screen or component in `frontend/ui-app` (or a
new design-system primitive behind it). A backend capability without a view
goes to add-feature; a visual bug in an existing screen goes to fix-bug.

## Clarify

Confirm once, with a recommended default for each: which service endpoint the
screen reads (and whether its typed client exists), and whether the screen
needs a new design-system component or composes existing ones. An absent
operator proceeds on the defaults; record what was assumed in the bead notes
(AGENTS.md rule).

## Steps

1. Compose from `@scaffold/design-system` primitives and presets first; add a
   new preset only when nothing composes, following the catalog conventions in
   AGENTS.md (implement, behaviour test, regenerate).
2. Generate the typed client before touching it: `make gen-api` re-renders
   clients from committed OpenAPI snapshots; `make gen-api-check` fails the
   battery when they drift. Never hand-write a fetch call to a service.
3. Surface failures as problem details: map non-2xx responses to the shared
   error UI rather than swallowing them (docs/guides/TESTING.md for the test
   conventions).
4. Test with vitest and testing-library, including the accessibility
   assertions; run `pnpm --filter @scaffold/ui-app test`.
5. Respect the bundle budget: `pnpm --filter @scaffold/ui-app size` (size-limit)
   must stay green; a new heavy dependency is a design decision, not a detail.

## Gates

- `pnpm --filter @scaffold/ui-app test` green, including accessibility
  assertions for the new screen.
- `pnpm --filter @scaffold/ui-app size` green — no silent bundle growth.
- `make gen-api-check` green: committed typed clients match the snapshots.
- `pnpm lint` and `pnpm format:check` clean; `make check` green for the repo.

## Done when

The screen is committed with the bead id, its data path runs through a
generated typed client, errors render as problem details, and the test and
size-limit output are quoted in the close comment.
