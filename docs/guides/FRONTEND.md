# Frontend

How the scaffold's web surface is built: the ui-app shell, the design system,
service calls through generated clients, problem-details errors, accessibility
and the bundle budget. Backend contracts live in
[docs/architecture/TECH_STACK.md](../architecture/TECH_STACK.md).

## App shell

`frontend/ui-app` is the React + Vite + Tailwind SPA and the scaffold's only
application service: it talks to generated services over Traefik, carries no
business logic of its own, and ships with route-level code splitting (the react
and vendor chunks are separated deliberately). Start it through the compose
stack (`make up`) rather than a stray dev server, so proxies and TLS match
production.

## Components

Every visual element comes from `frontend/design-system` — primitives, kernels
and presets — not from ad-hoc markup. The catalog is regenerated with
`pnpm generate`; adding a component means implementing it under `presets/`,
adding a behaviour test, and regenerating, per the catalog conventions in
[design-system freeze and tiers](../design-system/FREEZE.md). Storybook (`make storybook-serve`) is the review surface for new
components.

## Calling services

Services are reached only through generated typed clients: `make gen-api`
re-renders them from the committed OpenAPI snapshots, and `make gen-api-check`
fails the battery when they drift. A hand-written fetch call to a service is a
defect; so is calling an endpoint the snapshot does not declare.

## Errors

Non-2xx responses render as problem details (RFC 9457): the shared error UI
maps status, title and detail instead of swallowing them, and a 503 from a
missing resource stays visible rather than degrading silently. Validation
failures surface the same way, so the operator always sees the platform's
contract, not a stack trace.

## Accessibility

Screens are tested with vitest and testing-library including accessibility
assertions (roles, names, keyboard reach); run
`pnpm --filter @scaffold/ui-app test` before claiming a screen done. A screen
without focus order or name is not done.

## Budgets

The bundle budget is enforced, not admired: `pnpm --filter @scaffold/ui-app
size` (size-limit) gates growth, and `pnpm build` reports the gzipped main
bundle. A new heavy dependency is a design decision recorded in the bead, not a
detail smuggled in through an import.
