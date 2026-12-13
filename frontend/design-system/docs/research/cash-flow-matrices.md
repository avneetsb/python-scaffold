# Research: cash flow matrices (inflow, outflow and net for each period in one grid, with a negative net shown by its sign)

Bead: scaffold-rx1.4.13.12 (catalog component Cash flow matrices). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Investopedia cash flow statement (https://www.investopedia.com/terms/c/cashflowstatement.asp):

- "The cash flow statement has three key sections: operations, investments, and financing."
- "the cash flow statement is focused on cash accounting"

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "When comparing columns of numbers, align the numbers to the right in table cells."

MDN th element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th):

- "The exact nature of this group is defined by the scope and headers attributes."

## Findings and decision

1. One row per period with inflow, outflow and net. The net is inflow minus outflow in whole cents (netFlows); a
   negative net is printed with its sign and carried as data-net.
2. Period labels are row headers (th scope="row") and the columns have headers, so a screen reader reads each figure
   with its name.
3. No periods says so; loading and error are a status region and an alert.

## Conflict and choice

The statement is split into operations, investing and financing; the matrix is period by period and shows one total flow
per period. The three-section split is a named gap.

## Responsive behaviour

Root is an inline-size container named cashflow. From md the cell padding grows from 8px to 12px.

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
- Investopedia cash flow statement (https://www.investopedia.com/terms/c/cashflowstatement.asp): read as domain
  reference, not a design system.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No operations, investing and financing split; one net per period.
- No totals row across periods.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
