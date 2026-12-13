# Research: data tables (sortable tables with header toggles, aria-sort, and empty, loading and error states)

Bead: scaffold-rx1.4.13.1 (catalog component Data tables). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG table pattern (https://www.w3.org/WAI/ARIA/apg/patterns/table/):

- "aria-sort is set to an appropriate value on the header cell element for the sorted column or row"

Carbon Design System data table (https://carbondesignsystem.com/components/data-table/usage/):

- "Columns can be sorted in ascending or descending order."
- "Sorting controls are located in the column headers"

GitHub Primer data table (https://primer.style/product/components/data-table/):

- "Clicking a sorted column toggles between ascending and descending"

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "When comparing columns of numbers, align the numbers to the right in table cells."
- "Use the table component to make information easier to compare and scan for users."

MDN table element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table):

- "represents tabular data"

MDN th element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th):

- "The exact nature of this group is defined by the scope and headers attributes."

WCAG 2.2 Understanding 2.5.8 Target Size (Minimum)
(https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html):

- "The size of the target for pointer inputs is at least 24 by 24 CSS pixels"
- "2.5.5 Target Size (Enhanced) uses the larger 44 by 44 CSS pixel measure as its threshold size."

## Findings and decision

1. A native table with a button in each sortable header. Each click toggles ascending and descending on that column
   (Primer's rule); the active header carries aria-sort, and the others report none.
2. Numeric-looking cells sort as numbers and other cells as text, so 90 sorts before 1200. The sort returns a new array
   and leaves the input rows unchanged.
3. With no rows the header stays and the body says so, so a reader does not lose the column names. Loading and error
   replace the table with a status region and an alert.
4. Sort buttons are at least 44 by 44 CSS pixels (the project target; WCAG 2.5.5 uses the same measure for enhanced
   targets, and 2.5.8 sets 24).
5. Right alignment of numeric columns (GOV.UK) is not applied in this preset; the cells stay start-aligned. This is a
   named gap, not an oversight.

## Conflict and choice

Carbon shows sort icons only on hover; Primer keeps a persistent state. The preset shows the sort state as text in
aria-sort and keeps no hover-only control, so the state is not visual-only.

## Responsive behaviour

Root is an inline-size container named datatables. From md (640 CSS pixels) the cell padding grows from 8px to 12px;
below it the cells stay compact.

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

- Numeric right alignment (GOV.UK) is not applied.
- Multi-column sort is not supported; one column is sorted at a time.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
