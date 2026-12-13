# Research: progress trackers (an ordered list of stages with the current stage marked and earlier stages read as done)

Bead: scaffold-rx1.4.7.19 (catalog component Progress trackers). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Carbon Design System progress indicator (https://carbondesignsystem.com/components/progress-indicator/usage/):

- "A progress indicator guides users through any linear, multistep task by showing the user their completed, current, and future steps."
- "They show which step the user is currently on, the total number of steps, and overall progress in completing a task."

NN/g progress indicators (https://www.nngroup.com/articles/progress-indicators/):

- "Wait animations, such as percent-done bars and spinners, inform users of the current working state"

MDN progressbar role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role):

- "The progressbar role defines an element that displays the progress status for tasks that take a long time."

MDN aria-current attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current):

- "When you have a group of related elements, such as several links in a breadcrumb or steps in a multi-step flow"

## Findings and decision

1. A progress tracker shows a linear sequence of stages. It is an ordered list (`ol`) so the count and order are announced.
2. The current stage carries `aria-current="step"`, the value the MDN reference gives for the current item of a multi-step
   flow. Earlier stages read as done and later stages as to do. The state words ("Done", "Current", "To do") are drawn
   by CSS from `data-state-label`, so the stage's text is the step name alone. Screen readers announce generated content
   in the engines that expose it; whether each engine does is not checked in this record, so the state is also carried by
   `aria-current` and the position in the list.
3. A progress role is not used for the stage list, because the stages are not a single measured quantity. The
   `progressbar` role in MDN is for a task that takes time; a loading state uses `role="status"` instead.
4. With no stages the tracker says "No stages yet.". Loading is announced with `role="status"`.
5. Each stage is text, not a control, so no 44 by 44 target applies; the tracker is not interactive.

## Keyboard contract

Not interactive. No keys are captured.

## Responsive behaviour

Root is an inline-size container named `progresstrack`. Below md the stages stack as a vertical list with the state word
beside each stage. From md the stages sit in a row, joined by a rule, with the state word below each stage.

## Dark-theme token mapping

Done stages use `--ds-color-success-600` on the marker; the current stage uses `--ds-color-brand-600`; to-do stages use
`--ds-text-subtle`. The state word is always present, so hue is never the only signal. Semantic and brand hues stay
constant across themes. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the stacked layout
applies. `aria-current` and ordered lists are standard in all three engines. Chrome, Safari and Firefox were not run in a
browser in this session.

## Comparable systems surveyed

- Carbon Design System progress indicator (https://carbondesignsystem.com/components/progress-indicator/usage/): learned, not used.
- Radix Primitives progress (https://www.radix-ui.com/primitives/docs/components/progress): learned, not used.
- NN/g progress indicators (https://www.nngroup.com/articles/progress-indicators/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

An ordered list with `aria-current="step"` over a progress bar. Carbon's guidance is that the indicator shows completed,
current and future steps, which is a list of stages, not a percentage.

## Gaps (named, not closed)

- A percentage bar for a single task is a different component (progress bars), not covered here.
- A failed stage is not marked distinctly; the state words are Done, Current and To do only.
- Generated state words are not confirmed to be read by every screen reader; see finding 2.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
