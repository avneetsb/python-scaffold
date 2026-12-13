# Research: reconciliation split views (matched and unmatched items side by side with the counts stated, so nothing is dropped)

Bead: scaffold-rx1.4.13.13 (catalog component Reconciliation split-views). Retrieved 2026-12-12: each page below was
fetched in full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Investopedia account reconciliation (https://www.investopedia.com/terms/r/reconciliation.asp):

- "Accounting reconciliation is the systematic process of identifying discrepancies between financial records to
  maintain accurate and consistent financial reporting."
- "The account reconciliation process involves cross-checking internal records with external statements, such as bank
  statements or invoices, and identifying any discrepancies."

WAI-ARIA APG window splitter pattern (https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/):

- "Enter : If the primary pane is not collapsed, collapses the pane."

MDN container queries guide (https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries):

- "Container queries are an alternative to media queries"

WCAG 2.2 Understanding 1.4.10 Reflow (https://www.w3.org/WAI/WCAG22/Understanding/reflow.html):

- "320 CSS pixels is equivalent to a starting viewport width of 1280 CSS pixels wide at 400% zoom."

## Findings and decision

1. Two named regions, Matched and Unmatched, each with its count stated first (reconCounts). Every item appears in
   exactly one region, so nothing is dropped.
2. Below md the regions stack in one column; from md they sit side by side in two columns. The stacked layout is the
   reflow-safe default at narrow widths.
3. No rows says nothing to reconcile; loading and error are a status region and an alert. The outer group is named by
   the label.

## Conflict and choice

APG window splitter lets the reader resize the panes. A reconciliation view is read-only and has no pane to collapse, so
the splitter is not adopted; the two-column layout is fixed by the container width.

## Responsive behaviour

Root is an inline-size container named recon. Below md one column with 8px gap; from md two columns of equal width with
a 16px gap. List items are at least 44px tall.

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
- Investopedia account reconciliation (https://www.investopedia.com/terms/r/reconciliation.asp): read as domain
  reference, not a design system.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No drag or resize of the split; the two columns are fixed.
- No matching action: the view shows the state, it does not change it.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
