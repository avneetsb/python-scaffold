# Research: invoice previews (the invoice as it will be sent)

Bead: scaffold-rx1.4.19.7 (catalog component Invoice previews). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- MDN, table element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table): on the deprecated summary attribute,
  "Use the <caption> element instead, as this attribute is deprecated." The example on that page gives the table a caption
  and marks its header cells with scope.
- W3C APG, Table Pattern (https://www.w3.org/WAI/ARIA/apg/patterns/table/): "Like an HTML table element, a WAI-ARIA table is
  a static tabular structure containing one or more rows that each contain one or more cells; it is not an interactive
  widget."
- Carbon Design System, data table (https://carbondesignsystem.com/components/data-table/usage/): "Avoid placing data tables
  inside data tables or smaller containers where the information can feel cramped or needs truncation."
- MDN, Intl.NumberFormat (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat):
  "The Intl.NumberFormat object enables language-sensitive number formatting."

## Systems surveyed (learned, not used)

- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/): "Use the table component to make
  information easier to compare and scan for users."
- Atlassian Design System, components (https://atlassian.design/components/): "A dynamic table displays rows of data with
  built-in pagination, sorting, and re-ordering functionality."
- Carbon Design System, data table loading state (https://carbondesignsystem.com/components/data-table/usage/): "use skeleton
  states instead of spinners." (noted for the loading state, which shows a status line.)

No code is copied from any surveyed system.

## Findings and decision

1. The lines are a real table: a caption ("Line items"), a header row with scope column headers, and one row per line with
   the description as the row header. The MDN example and the APG table pattern both support this structure.
2. Totals are written below the table as sentences (subtotal, tax, total). They are not table rows, so each total reads as
   one sentence and the total's text is a single element.
3. Every total is computed from the lines (`invoiceTotals`), never typed in. Quantity is a whole number and the unit price
   is whole cents. The tax rate is a fraction (0.08 is 8%), converted once to basis points, and the tax is rounded half
   away from zero in integer arithmetic (`multiplyBps`). No float is used for the tax amount.
4. A line that cannot be billed (quantity or unit price not positive) is left out of the table and named in a role alert
   ("N line is left out…"). It is not dropped silently.
5. Amounts are formatted through Intl (USD), with grouping: $1,019.99.

## States

Default shows the caption, the line table and the three totals inside the region named by the label. Empty (no billable
lines) says "No line items to invoice." and names any lines left out. Loading is a status region. Error is an alert region.
Invalid is a line that cannot be billed, named as above. Disabled does not apply: the preview has no control.

## Keyboard and ARIA

Read-only; no keyboard contract. The table is named "Line items" by its caption and the region by the label. Row headers are
the line descriptions. The left-out note is a role alert.

## Responsive behaviour

The root is an inline-size container named "invoice-previews". The table fills its container width; amounts and quantities
align to the end edge, descriptions to the start. From the md breakpoint (640px) the cell padding grows from space-1 to
space-2. Below it, the base padding applies.

## Dark-theme token mapping

Table text uses --ds-text and the surface uses --ds-surface through DsSurface. Totals use the same text token. No semantic
hue is used, so both themes need no override. Light and dark stories cover both, plus the left-out case.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Support: Chrome
  106 to 158, Safari 16.0 to 27.1, Firefox 110 to 161. Below those versions the base padding applies.
- The table, caption and scope markup are standard HTML and rely on no engine-specific behaviour. Intl.NumberFormat is
  covered by the MDN quote above.
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- Discounts, multiple currencies and a per-line tax rate are not in this preview; the tax rate is one rate for all lines.
- The table is not virtualized; a long invoice needs the virtualized table kernel.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
