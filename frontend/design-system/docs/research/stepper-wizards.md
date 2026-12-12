# Research: stepper wizards (step count stated up front, progress in title and heading, ordered step list with aria-current, visible progress cue)

Bead: scaffold-rx1.4.7.20 (catalog component Stepper Wizards). Retrieved 2026-12-12: one full page read (W3C WAI
Multi-page Forms tutorial) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

W3C WAI, Multi-page Forms (read in full, 2026-12-12, https://www.w3.org/WAI/tutorials/forms/multi-page/):

- "If possible, the first step of a form should explain how many steps will follow. Each step should inform the user
  about the progress they are making."
- "Changing the title of the page to include the progress gives immediate feedback."
- "Using the main heading to inform users is a good way to provide the same information for people scanning the page
  visually."
- "If a form has a known number of steps to be completed, a step-by-step indicator can help users orient themselves. In
  the example below, we use an ordered list with a list item for every step. Visually hidden text is used to indicate
  the current and completed steps."
- "If possible, provide a link to steps already completed, so the user can review them. In this case, any data already
  entered in the current step should be saved."
- "Make it easy to recognize and to skip optional stages."

Search snippets (2026-12-12, not read in full):

- a11y examples multi-step forms, https://a11y-examples.com/examples/multi-step-forms/: "aria-current="step" is
  specifically designed for step indicators in wizards."
- horizonx stepper component, https://horizonx.so/blog/stepper-component: "Mark the current step with
  aria-current="step" and validate each step before the user moves on."
- GitHub GDS issue 902, https://github.com/sovereignsquad/general-design-system/issues/902: a display-only step
  indicator with aria-current; a reported gap where a stepper always renders clickable step buttons.

## Findings and decision

1. The first step states the number of steps; each step states the progress (W3C).
2. Progress is also in the page title and main heading (W3C).
3. The step indicator is an ordered list, one item per step; current and completed states are visually hidden text (W3C)
   and `aria-current="step"` on the current step (a11y examples, horizonx).
4. Completed steps may be linked for review, and entered data is kept (W3C).

## Conflict and choice

- A display-only indicator versus clickable steps (GDS issue): clickable completed steps are a review path the W3C page
  recommends; the current step is never a link. Choice: completed steps link back when the caller allows it; the current
  and future steps are not links.

## Comparable systems surveyed

- W3C WAI Multi-page Forms (read in full), a11y examples, horizonx, GitHub GDS issue (snippets).

## Gaps (named, not closed)

- The title and heading progress text is a page-level concern, not a preset concern; the preset does not set the page
  title.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
