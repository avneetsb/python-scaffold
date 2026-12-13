# Research: buttons (ordinary, toggle, loading, disabled, target size)

Bead: scaffold-rx1.4.1.1 (catalog component Buttons). Retrieved 2026-12-12 with web_search. Calls for this record: one
(three queries), within the K3 budget of 8.

## Sources and quotes

Pattern and keyboard (this pass; learned, not used):

- W3C APG button pattern, https://www.w3.org/WAI/ARIA/apg/patterns/button/: "A button is a widget that enables users to
  trigger an action or event, such as submitting a form, opening a dialog, canceling an action, or performing a delete
  operation." A dialog-opening button conventionally ends its label with an ellipsis, for example "Save as…".
- W3C APG button examples, https://www.w3.org/WAI/ARIA/apg/patterns/button/examples/button/: the toggle button handles
  Enter and Space.
- MDN button role, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role:
  "aria-pressed=\"false\" when a button is not currently pressed, aria-pressed=\"true\" to indicate a button is
  currently pressed, and aria-pressed=\"mixed\" if the button is considered to be partially pressed."

States (this pass; learned, not used):

- UX Patterns for Developers, https://uxpatterns.dev/patterns/forms/button: a loading state "replaces or overlays the
  button content", "should maintain the button's original width", "prevents multiple clicks during loading", and adds
  loading text alongside a spinner.
- Maersk Design System, https://designsystem.maersk.com/components/button/: states are default, hover, focus, active,
  disabled and loading; "Disabled: the background is faded so it is clear that the action is not available yet."

Target size (this pass; learned, not used):

- W3C WCAG 2.2 Understanding 2.5.5, https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html: "The size of
  the target for pointer inputs is at least 44 by 44 CSS pixels" (AAA), with exceptions for an equivalent control.
- W3C technique C44, https://www.w3.org/WAI/WCAG22/Techniques/css/C44: use CSS so targets are at least 44 by 44 CSS
  pixels.

## Findings and decision

1. Semantics (buttons refine bead): a native button element; the label states the action; a label that opens a dialog
   ends in an ellipsis (APG). Toggle buttons use aria-pressed true, false, or mixed (MDN) and keep their label constant.
2. Keyboard (buttons refine bead): Enter and Space activate (APG).
3. States (buttons refine bead): default, hover, focus, active, disabled, loading, error. A loading button keeps its
   width, blocks a second activation, and carries text next to its spinner (UX Patterns). Disabled is shown by a faded
   background and by the disabled attribute (Maersk).
4. Target (buttons refine bead): the pointer target is at least 44 by 44 CSS pixels, and icon-only buttons add padding
   to reach it (WCAG C44).

## Comparable systems surveyed (learned, not used)

- W3C APG and WCAG (accessibility references); UX Patterns for Developers (pattern write-up); Maersk Design System
  (component system with states). The DoD asks for three design systems; the deviation is stated here.

## Gaps (named, not closed)

- The exact loading-state timing (spinner delay) is not sourced; the preset uses a fixed rule set, checked by its test.
- The error state wording is not sourced here; it follows form-field.md for messages.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
