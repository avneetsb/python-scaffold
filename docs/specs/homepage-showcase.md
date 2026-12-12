# Spec: default homepage demonstrates every UI component and feature

Status: accepted (owner accepted 2026-12-12; intake step 3 done; beads are created from this spec in step 4)
Owner: Avneet Singh Bindra
Slug: homepage-showcase

Idea (one line, as given): "the default scaffold homepage shown at http://localhost/ should demo all UI components, all application features".

## Problem

A new person who runs the scaffold and opens `http://localhost/` sees a generic landing page. They
cannot tell which UI components exist, what the application can do, or how the approval flow works
without reading the code. The homepage should be the living catalogue of the product.

## Users

A developer or owner who starts the local stack with `make up` and opens `http://localhost/` to see
what the scaffold offers. No public users and no authentication (local-only scaffold).

## Outcomes

- The homepage shows one section per design-system component and per ui-app page (Home, Items,
  Models, Runs, Events).
- Each feature section links to its real page and shows live data when its backend is reachable.
- The approve and reject flow is demonstrated by a canned run that pauses for approval.
- Each component section shows its variants and states.
- The homepage links to Storybook.

## Non-goals

- Adding new components to the design-system catalog. The catalog is frozen (ADR-0012); the
  showcase composes existing components only.
- Changing the behaviour of the Items, Models, Runs, or Events pages.
- Public hosting, authentication, or any production deployment (H1 is out of scope).
- Replacing Storybook.

## Acceptance scenarios

- **Given** the stack is running, **When** a person opens `http://localhost/`, **Then** the page
  returns HTTP 200 and shows a section for every exported design-system component.
- **Given** the stack is running, **When** a person opens `http://localhost/`, **Then** the page
  shows a section for each ui-app page (Home, Items, Models, Runs, Events), each linking to its page.
- **Given** a backend is unreachable, **When** a person opens `http://localhost/`, **Then** the
  affected feature section shows a "service unavailable" state and the rest of the page still loads.
- **Given** the stack is running, **When** a person starts the demo run on the homepage, **Then** an
  approve and reject card appears, and choosing either one completes the run without side effects.
- **Given** a new design-system component is exported but not added to the homepage, **When** the
  coverage test runs, **Then** the test fails and names the missing component.

## NFR budgets

- Homepage first contentful paint at most 2 seconds on the local stack, measured on the initial
  shell load. Catalog sections are lazy-loaded below the fold and do not count toward first paint.
  Measured with a browser timing check against `http://localhost/` in the smoke test.
- Component coverage 100 percent of exported design-system components: every hand-written
  primitive, surface, and kernel export, and every catalog component file (229 components, counted
  2026-12-12 by scripts/gen_showcase_manifest.py; stories and tests excluded). Measured by the
  coverage test in the acceptance scenarios.
- The initial bundle (entry chunk) adds no more than 150 KB gzipped over the current homepage. Each
  catalog category chunk is lazy-loaded and no more than 150 KB gzipped. Measured by the production
  build size report for the ui-app.

## Risks

| Risk                                               | Likelihood | Impact | Mitigation                                                                           |
| -------------------------------------------------- | ---------- | ------ | ------------------------------------------------------------------------------------ |
| Demo run triggers real side effects                | Low        | High   | Canned input and a workflow with no outbound calls; checked by the approval scenario |
| Homepage grows slow as components are added        | Medium     | Medium | Lazy-load each feature section; the FCP budget is checked in smoke                   |
| Coverage test drifts from the real component list  | Medium     | Medium | The test reads the design-system export list, not a hand-kept array                  |
| Catalog freeze violated by new showcase components | Low        | Medium | Showcase composes existing components only; ADR-0012 applies                         |

## Open questions with defaults

- **Question:** Which components are shown? **Decision (owner, 2026-12-12, option B):** render every
  catalog export, with catalog sections lazy-loaded so the initial-load budgets hold. **Previous
  default:** every component exported from `frontend/design-system`, plus the ui-app's own
  components.
- **Question:** Which features are shown? **Default:** the five ui-app pages (Home, Items, Models,
  Runs, Events), each as a demo card linking to its real page.
- **Question:** Do the demos call live services or use fixtures? **Default:** live services, with a
  "service unavailable" state when a backend is down.
- **Question:** What does the approval demo do? **Default:** a demo run that pauses for approval on
  canned input, with no real side effects.
- **Question:** Are variants and states shown? **Default:** yes, every variant (disabled, loading,
  error, and so on).
- **Question:** Does the homepage link to Storybook? **Default:** yes, as a link at the bottom of the
  page, with Storybook unchanged.
- **Question:** How is coverage verified? **Default:** the coverage test named in the acceptance
  scenarios, plus a smoke check that `http://localhost/` returns HTTP 200.

[Back to the documentation hub](../README.md)
