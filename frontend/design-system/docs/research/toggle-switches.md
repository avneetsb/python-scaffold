# Research: toggle switches (immediate effect, inline label, native checkbox versus role switch)

Bead: scaffold-rx1.4.4.6 (catalog component Toggle Switches). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

When to use (learned, not used):

- Material Design 3 switch guidelines, https://m3.material.io/components/switch/guidelines: "Switches should be
  immediate. Use checkboxes instead" for choices that need saving; "Switches should always be paired with an inline
  label describing what the switch controls when selected."
- PatternFly switch, https://www.patternfly.org/components/switch/design-guidelines/: "When a user toggles a switch, the
  change should save automatically without the need for additional action"; the form label names the setting.
- NN/G toggle switch guidelines, https://www.nngroup.com/articles/toggle-switch-guidelines/: toggles are "best used for
  changing the state of system functionalities and preferences"; a toggle "may replace two radio buttons or a single
  checkbox".

Pattern and semantics (learned, not used):

- W3C APG switch pattern, https://www.w3.org/WAI/ARIA/apg/patterns/switch/: "a switch is an input widget that allows
  users to choose one of two values: on or off"; unlike checkboxes it has no mixed state.
- MDN ARIA switch role, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role: the
  `switch` role represents one of two values, on or off (W3C APG switch pattern, paraphrase) and is functionally a checkbox otherwise.
- Cieden toggle UI, https://cieden.com/book/atoms/toggle-switch/the-art-of-toggle-ui: "Prefer a native checkbox styled
  as a switch where appropriate. For a custom control, use `role="switch"`"; the state is communicated with
  `aria-checked`.
- MDN checkbox, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox: a `switch`
  attribute on a checkbox "represents an on/off switch rather than a normal checkbox" and exposes switch semantics where
  supported.

Touch and state (learned, not used):

- Material Design 3 switch accessibility, https://m3.material.io/components/switch/accessibility: the handle grows to
  indicate interactivity (paraphrase; the cited page was not readable); keyboard toggles it; users get feedback by input type.
- md3.io switch accessibility, https://md3.io/components/switch/accessibility/: "Try two switches and one disabled
  switch. The value changes" when toggled.

## Findings and decision

1. A switch is for an immediate setting; a choice saved with a form is a checkbox (M3, PatternFly, NN/G).
2. The label is visible and inline and says what "on" does (M3).
3. Semantics: a native checkbox with the `switch` attribute where the platform supports it; otherwise `role="switch"`
   with `aria-checked` on a button (Cieden, MDN, APG).
4. Disabled state is announced and not toggleable (md3.io).
5. The handle grows on interaction for touch and pointer (M3).

## Conflict and choice

- A native checkbox with `switch` (MDN) versus a custom `role="switch"` (APG, Cieden): the native path keeps form
  posting and the checkbox semantics. Choice: native checkbox with the `switch` attribute, and `role="switch"` only for
  the custom fallback.

## Comparable systems surveyed (learned, not used)

- Material Design 3 (two pages plus md3.io), PatternFly, NN/G, W3C APG, MDN (two pages), Cieden.

## Gaps (named, not closed)

- The `switch` attribute is not supported in every engine; the fallback is verified in the cross-engine pass
  (scaffold-rx1.2.16), not here.
- The handle-size animation and touch target are verified in the token and cross-engine passes, not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
