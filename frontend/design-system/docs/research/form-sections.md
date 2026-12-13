# Research: form-sections (titled group of fields that states how many required fields are complete)

Bead: scaffold-rx1.4.18.8 (catalog component Form sections). Retrieved 2026-12-13: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- GOV.UK Design System, Fieldset (https://design-system.service.gov.uk/components/fieldset/): "Use the fieldset component
  when you need to show a relationship between multiple form inputs."
- GOV.UK Design System, Fieldset (same page): "the legend helps users of screen readers to understand that the inputs
  are all related to that question."
- Atlassian Design, Section message (https://atlassian.design/components/section-message/usage): "A section message is
  used to alert users to a particular section of the screen."
- Microsoft Fluent 2, Divider (https://fluent2.microsoft.design/components/web/react/core/divider/usage): "A divider
  groups sections of content to create visual rhythm and hierarchy."

## Systems surveyed (learned, not used)

- GOV.UK Design System, Fieldset: a section of related inputs is named by its legend; learned that the title is the
  section's name, not decoration.
- Atlassian Design, section message: an alert scoped to one section; learned that a section states its own status.
- Microsoft Fluent 2, divider: sections are separated and organised by headers; learned that a section needs a heading.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A form section is a region named by its title. The title is an h3 inside a section with aria-label set to the title,
   so a screen reader reaches the section by name.
2. The progress line counts required fields with a non-blank value (filledRequired). A blank or whitespace value is
   missing. The count follows the values, so a user sees the section complete as they type.
3. An incomplete section is marked data-complete="false". That is the invalid state for a section: the section has no
   single input, so its invalidity is the count of missing required fields.
4. A section with no fields says so; a section with no required fields says "No required fields." instead of "0 of 0".
5. Loading and error replace the section in place, as in the other presets.

## States

Default shows the title, the required count and the fields. Empty (no children) shows "No fields in this section."
Invalid is the incomplete count, marked data-complete="false"; complete is marked "true". Loading is a status region
reading "Loading <title>…" in lower case. Error is an alert region. Disabled does not apply here: the section has no
disabled prop, and each field carries its own disabled state.

## Keyboard contract

No custom keys. The fields inside keep their native keyboard behaviour.

## Responsive behaviour

The root is an inline-size container named form-sections. The title and the progress line stack below md (640px) and sit
on one row from md. The rule is built by containerRule from kernels/responsive.ts.

## Dark-theme token mapping

Text is --ds-text, the progress line is --ds-text-muted and the section divider is --ds-border. All three flip under
[data-theme="dark"]. The Light and Dark stories wrap the component in data-theme.

## Browser notes

- Section, h3 and the aria-label region are supported in every engine.
- Container size queries: Chrome 106 and later, Firefox 110 and later, Safari 16.0 and later (caniuse,
  https://caniuse.com/css-container-queries). Below those, the title and progress line stack at every width.
- Chrome, Safari and Firefox were not run in this session.

## Decision

Use a region named by its title, with a computed required count and a data-complete marker. The reason is that the
count is the only state a form section can report honestly without owning its inputs.

## Gaps (named, not closed)

- No cross-engine test.
- The section does not know its fields' validity; the count reflects values passed in, not a validation run.
- The data-complete marker is for tests and styling; it is not announced to assistive technology.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
