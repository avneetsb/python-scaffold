# Research: stepper wizards (a multi-step form that moves forward and back through named steps)

Bead: scaffold-rx1.4.7.20 (catalog component Stepper wizards). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

NN/g wizards (https://www.nngroup.com/articles/wizards/):

- "A common application-design pattern for inputting information, wizards work well for processes that are performed only occasionally."

Carbon Design System progress indicator (https://carbondesignsystem.com/components/progress-indicator/usage/):

- "When the user is working through a linear process that can be organized into three or more steps."
- "When user inputs should be validated before progressing to the next step."

MDN aria-current attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current):

- "When you have a group of related elements, such as several links in a breadcrumb or steps in a multi-step flow"

WCAG 2.2 Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html):

- "In content implemented using markup languages, status messages can be programmatically determined through role or properties"

## Findings and decision

1. A wizard suits a linear process of three or more steps, as Carbon's guidance says, and an occasional task, as NN/g says.
2. The step list is an ordered list. The current step carries `aria-current="step"` and each completed step is marked done
   in text as well as by its position.
3. Back and Next move one step and are disabled at the ends, so the boundary is clear to every reader.
4. When the step is invalid, Next is disabled and the reason is announced with `role="alert"`; Carbon's guidance is that
   input is validated before the next step, so the wizard does not advance on invalid input.
5. Every control is at least 44 by 44 CSS pixels. Loading is announced with `role="status"`. With no steps the wizard says
   "No steps to show.".

## Keyboard contract

- Tab moves through Back and Next in order.
- Enter activates the focused button (native button behaviour). Disabled buttons are skipped by Tab.

## Responsive behaviour

Root is an inline-size container named `stepper`. Below md the steps stack vertically above the Back and Next controls. From
md the steps sit in a row and the Back and Next controls sit at the row end.

## Dark-theme token mapping

Completed steps use `--ds-color-success-600` on their marker; the current step uses `--ds-color-brand-600`; the invalid
message uses `--ds-color-danger-600`. Each state has a word, so hue is not the only signal. Brand and semantic hues stay
constant across themes. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the stacked layout
applies. Chrome, Safari and Firefox were not run in a browser in this session.

## Comparable systems surveyed

- Carbon Design System progress indicator (https://carbondesignsystem.com/components/progress-indicator/usage/): learned, not used.
- Radix Primitives progress (https://www.radix-ui.com/primitives/docs/components/progress): learned, not used.
- NN/g wizards (https://www.nngroup.com/articles/wizards/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Back and Next controls with an invalid gate, not free navigation to any step. Free jumps would skip validation, which the
Carbon guidance rules out. The step list is a display, not a set of links.

## Gaps (named, not closed)

- Free navigation to a completed step by clicking it is not implemented.
- Saving a draft between steps is not part of this component.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
