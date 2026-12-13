# Research: checkboxes (label, 24 px target, clickable label, checkbox versus switch)

Bead: scaffold-rx1.4.4.1 (catalog component Checkboxes). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Usage and layout (learned, not used):

- USWDS checkbox, https://designsystem.digital.gov/components/checkbox/: "They're always followed by a label or
  instructions that clearly indicate what checking the box represents."
  of its label; make the whole area clickable, including the label (paraphrase); "select all that apply" clarifies how
  many can be checked.
- PatternFly checkbox, https://www.patternfly.org/components/forms/checkbox/design-guidelines/: use checkboxes for "5 or
  fewer options"; above five, use a select list; a single checkbox can enable or disable a setting.

Target size (learned, not used):

- W3C WCAG 2.5.8 target size (minimum), as quoted by OpenA11y,
  https://opena11y.github.io/evaluation-library/rule-target-size_5.html: "Radio button and checkbox activation areas are
  at least 24 by 24 CSS pixels."

Group and required state (learned, not used):

- Turas checkbox group, https://www.turasdesignsystem.nhs.scot/form-components/checkbox-group/: a visible group label; a
  hint such as "Select all that apply"; a label tag so that both checkbox and label select the option.
- Primer CheckboxGroup, https://www.primer.style/product/components/checkbox-group/accessibility/: the group label
  states "(required)" in text, the visual indicator alone should not carry the requirement (paraphrase; the cited page was not readable).
- W3C grouping controls, https://www.w3.org/WAI/tutorials/forms/grouping/: a `fieldset` groups the controls and a
  `legend` labels the group.

Checkbox versus switch (learned, not used):

- NN/G toggle switch guidelines, https://www.nngroup.com/articles/toggle-switch-guidelines/: toggles change "the state
  of system functionalities and preferences"; a toggle "may replace ... a single checkbox" for two opposing states.
- Apple toggles, https://developer.apple.com/design/human-interface-guidelines/toggles.md: "Use a toggle to help people
  choose between two opposing values that affect the state of content or a view".

## Findings and decision

1. Each checkbox has a visible `label` element; the label area is clickable (Nova Scotia).
2. Activation area at least 24 by 24 CSS pixels (WCAG 2.5.8 as quoted by OpenA11y).
3. A group is a `fieldset` with a visible `legend`, and a hint such as "Select all that apply" (Turas, W3C).
4. A required group states "(required)" in text (Primer).
5. Five or fewer options as checkboxes; more go to a select (PatternFly).

## Conflict and choice

- A switch looks modern for on/off, but NN/G and Apple tie a toggle to a setting that takes effect at once, while a
  checkbox in a form is committed on submit. Choice: checkboxes for selections committed with a form; switches are a
  separate component (scaffold-rx1.4.4.6) for immediate settings.

## Comparable systems surveyed (learned, not used)

- USWDS, Nova Scotia Design System, PatternFly, W3C WCAG 2.5.8 (through OpenA11y), Turas, Primer, W3C WAI, NN/G, Apple
  HIG.

## Gaps (named, not closed)

- The indeterminate state is covered by scaffold-rx1.4.4.2 and not here.
- Rendering of the 24 px target across engines is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
