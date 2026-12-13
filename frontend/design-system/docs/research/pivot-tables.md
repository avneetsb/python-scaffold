# Research: pivot tables (grouped totals in first-seen order with a grand total)

Bead: scaffold-rx1.4.13.3 (catalog component Pivot tables). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Microsoft Support: create a PivotTable
(https://support.microsoft.com/en-us/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576):

- "A PivotTable is a powerful tool to calculate, summarize, and analyze data"

AG Grid pivoting (https://www.ag-grid.com/react-data-grid/pivoting/):

- "Pivot Totals"

Carbon Design System data table (https://carbondesignsystem.com/components/data-table/usage/):

- "Columns can be sorted in ascending or descending order."

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "When comparing columns of numbers, align the numbers to the right in table cells."

MDN th element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th):

- "The exact nature of this group is defined by the scope and headers attributes."

## Findings and decision

1. A pivot here is a one-key summary: records are grouped by one key and summed in first-seen order. Non-finite amounts
   count as zero, so a bad value cannot make the total NaN.
2. Each group is a row header (th scope="row"), so a screen reader announces the group with its total. A tfoot row gives
   the grand total, which is the sum of the group totals.
3. Totals are end-aligned in their column. The loading, error and empty states are text, a status region and an alert.

## Conflict and choice

Microsoft's PivotTable and AG Grid's pivot mode let the reader drag fields. A reader-driven pivot needs interaction the
scaffold does not own yet, so this record decides on the read-only summary only.

## Responsive behaviour

Root is an inline-size container named pivot. From md the cell padding grows from 8px to 12px.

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
- AG Grid pivoting (https://www.ag-grid.com/react-data-grid/pivoting/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No field drag, no column pivot and no multi-level grouping; the summary is one key only.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
