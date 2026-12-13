# Research: editable data grids (numeric cells edited in place with commit on blur or Enter, and rejected entries flagged)

Bead: scaffold-rx1.4.13.2 (catalog component Editable data grids). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG grid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/grid/):

- "Home : moves focus to the first cell in the row that contains focus."
- "Right Arrow : Moves focus one cell to the right."

Carbon Design System data table (https://carbondesignsystem.com/components/data-table/usage/):

- "Sorting controls are located in the column headers"

GitHub Primer data table (https://primer.style/product/components/data-table/):

- "Clicking a sorted column toggles between ascending and descending"

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "Use the table component to make information easier to compare and scan for users."

WCAG 2.2 Understanding 2.5.8 Target Size (Minimum)
(https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html):

- "The size of the target for pointer inputs is at least 24 by 24 CSS pixels"

## Findings and decision

1. Each numeric value is a text input in its own row. A value commits on blur and on Enter; a blank or non-numeric entry
   is not accepted, the input gets aria-invalid="true", and aria-describedby points to a message that says the value was
   kept.
2. Commit calls onCommit only when the value changes, so a repeated Enter and blur do not report twice.
3. Inputs use inputMode="decimal" so touch keyboards show digits, and are at least 44 by 44 CSS pixels.
4. Empty, loading, error and disabled states are text, a status region, an alert, and disabled inputs.

## Conflict and choice

APG grid defines arrow-key cell navigation with a roving tab stop. This preset is a simple column of inputs, so Tab
moves between cells in source order; the arrow-key grid contract is not adopted (see gaps).

## Responsive behaviour

Root is an inline-size container named editable. From md the cell padding grows to 12px and the inputs are at least
160px wide; below md the inputs keep a 44px target height.

## Dark-theme token mapping

The root colours its text with --ds-text and sets no hard-coded colour, so the surface is inherited from the page. Light
and dark stories flip through [data-theme="dark"]: only surfaces, borders and text change, and brand and semantic hues
stay constant (plan D4). Contrast per token pair in dark theme is not measured in this record.

## Browser notes

Container queries (size): caniuse lists the first supported versions as Chrome 106, Safari 16.0 and Firefox 110
(https://caniuse.com/css-container-queries: "✅ 106 - 158 : Supported", "✅ 16.0 - 27.1 : Supported", "✅ 110 - 161 :
Supported"). The root is an inline-size container; below those versions the base layout applies, which is one column or
the compact padding, so nothing is hidden. Native table, list, button and section elements are standard in all three
engines. Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the
scaffold-rx1.2.16 pass.

## Comparable systems surveyed

- Carbon Design System data table (https://carbondesignsystem.com/components/data-table/usage/): learned, not used.
- GitHub Primer data table (https://primer.style/product/components/data-table/): learned, not used.
- GOV.UK Design System table (https://design-system.service.gov.uk/components/table/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- APG arrow-key navigation between cells (roving tab stop) is not implemented; Tab moves between inputs.
- Single column only; a multi-column editable grid needs the grid contract above.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
