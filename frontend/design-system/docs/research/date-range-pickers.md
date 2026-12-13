# Research: date-range pickers (two native inputs, cross bounds, fieldset, no silent correction, presets)

Bead: scaffold-rx1.4.5.2 (catalog component Date-Range Pickers). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Structure and hints (learned, not used):

- USWDS date range picker, https://designsystem.digital.gov/components/date-range-picker/: separate labeled start and
  end fields with a hint "mm/dd/yyyy"; the page lists known WCAG issues, which this record treats as open.
- Turas date picker, https://www.turasdesignsystem.nhs.scot/form-components/date-picker/: "only restrict date choices
  when there is a clear reason to do so"; "explain why users cannot select a date"; "use separate date pickers for a
  s[eparate date]".
- Maersk date range, https://designsystem.maersk.com/components/date-range/: use for "a span of dates"; the end "depends
  on the start date"; do not use it for "two dates that are not one time span".

Linked fields (learned, not used):

- dev-components date range fields, https://dev-components.com/components/date-range-fields: a `fieldset` with a
  `legend`; a hint "Check-out must be on or after check-in."
- Slab date range field, https://slab-elements.dev/components/date-range-field/: "Each input's bound is the other's
  value, as well as `min` and `max`"; an end typed before the start "isn't changed to fit: it stays", and is flagged as
  `rangeUnderflow`; the form gets both values under `name`, "even when one is empty".
- Cognite date range picker, https://docs.cognite.com/cdf/aura/primitives/date-range-picker: "Enforce valid start/end";
  "Don't truncate dates inside the Input".

Calendar and presets (learned, not used):

- UX Patterns Guide date range picker, https://uxpatternsguide.com/patterns/date-range-picker/: "separate labeled start
  and end date fields with persistent format hints, a calendar trigger, and a shared calendar menu"; "applies or cancels
  the complete range deliberately".
- Neon UI DateRangePicker, https://ui.neon.com/base-components/date-range-picker: a preset rail beside the month grid; a
  start click and then an end click.

## Findings and decision

1. Two native `type="date"` inputs in a `fieldset` with a visible `legend` and a hint (dev-components, USWDS).
2. Each input's `min` and `max` are the other's value, so the browser picker offers only a valid span (Slab).
3. An end before the start is not silently moved; it is flagged with text that gives the rule (Slab, Cognite).
4. Form posting: both values are submitted under their names, even when one is empty (Slab).
5. Presets and a shared calendar are a later, separate step (UX Patterns, Neon).
6. Use only for one time span; two unrelated dates use two single date pickers (Maersk, Turas).

## Conflict and choice

- Single calendar range surface (UX Patterns, Neon) versus two linked native inputs (Slab): the linked inputs are
  reliable on every engine and mobile; the calendar surface is a later step. Choice: two linked native inputs now.

## Comparable systems surveyed (learned, not used)

- USWDS, Turas Design System, Maersk Design System, dev-components, Slab, Cognite Aura, UX Patterns Guide, Neon UI.

## Gaps (named, not closed)

- The shared calendar and presets are not shipped here.
- Known WCAG issues listed by USWDS are not checked against this preset; the cross-engine pass is scaffold-rx1.2.16.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
