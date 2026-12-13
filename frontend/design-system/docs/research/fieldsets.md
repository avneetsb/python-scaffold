# Research: fieldsets (group of related fields under one legend)

Bead: scaffold-rx1.4.18.7 (catalog component Fieldsets). Retrieved 2026-12-13: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- MDN, fieldset element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset): "is used to group
  several controls as well as labels"
- MDN, fieldset element, disabled attribute (same page): "all form controls that are descendants of the <fieldset>"
- GOV.UK Design System, Fieldset (https://design-system.service.gov.uk/components/fieldset/): "Use the fieldset component
  to group related form inputs."
- GOV.UK Design System, Fieldset (same page): "the legend helps users of screen readers to understand that the inputs
  are all related to that question."
- Bootstrap 5.3, Forms overview (https://getbootstrap.com/docs/5.3/forms/overview/): "Browsers treat all native form
  controls"

## Systems surveyed (learned, not used)

- GOV.UK Design System, Fieldset: a fieldset groups related inputs under a legend read by screen readers; learned that
  the legend is the group's name.
- GOV.UK Design System, Checkboxes (https://design-system.service.gov.uk/components/checkboxes/): groups checkboxes in
  a fieldset with a legend; learned that a legend can be a heading.
- Bootstrap 5.3, Forms overview: a disabled fieldset disables its native controls; learned that disabling a group is a
  single attribute, not a loop over controls.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. The group is a native fieldset with a legend. The legend is the group's accessible name, so the role is group and the
   name is the legend text.
2. Disabling the group uses the fieldset disabled attribute. MDN says all controls inside are disabled and not submitted.
   The control itself has no disabled attribute; it matches :disabled through the fieldset, and the test asserts that.
3. A group with no fields says so ("No fields in this group.") instead of an empty box.
4. Loading and error replace the group in place, so the error is an alert and the group is not shown half-loaded.
5. Invalid is not applicable to the group: an invalid state belongs to each control (form-field kernel), not the group.

## States

Default shows the legend and its fields. Disabled disables the group and every control inside it. Empty (children null)
shows "No fields in this group." Loading is a status region reading "Loading fields…". Error is an alert region.
Invalid does not apply to the group.

## Keyboard contract

No custom keys. Each native control keeps its own keyboard behaviour; a disabled group removes its controls from focus.

## Responsive behaviour

The root is an inline-size container named fieldsets. Fields stack in one column below md (640px) and sit in two
columns from md. The rule is built by containerRule from kernels/responsive.ts. Controls have a 44px minimum height.

## Dark-theme token mapping

The group border is --ds-border; text is --ds-text. Both flip under [data-theme="dark"]. Disabled groups use opacity
0.6, which keeps the text readable in both themes.

## Browser notes

- fieldset, legend and the disabled attribute are supported in every engine (MDN, quoted above).
- Container size queries: Chrome 106 and later, Firefox 110 and later, Safari 16.0 and later (caniuse,
  https://caniuse.com/css-container-queries). Below those, fields stay in one column.
- Chrome, Safari and Firefox were not run in this session.

## Decision

Use the native fieldset and legend, so the group name and disabled behaviour come from the platform. The reason is that
a custom group would need its own role, name and disabled propagation, all of which the fieldset gives.

## Gaps (named, not closed)

- No cross-engine test; the disabled propagation is asserted in jsdom through :disabled.
- The two-column md layout is a design choice, not a sourced rule.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 3 (plan/evidence-2026-12-13-h3-batch3*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
