# Research: balance sheet trees (accounts nested under their groups, each group showing the total beneath it)

Bead: scaffold-rx1.4.13.10 (catalog component Balance sheet trees). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Investopedia balance sheet (https://www.investopedia.com/terms/b/balancesheet.asp):

- "The balance sheet adheres to a formula in which assets are equal to the sum of liabilities and shareholders' equity."

WAI-ARIA APG treeview pattern (https://www.w3.org/WAI/ARIA/apg/patterns/treeview/):

- "When focus is on a closed node, opens the node; focus does not move."

Carbon Design System tree view (https://carbondesignsystem.com/components/tree-view/usage/):

- "Keyboard controls"

## Findings and decision

1. Groups show the total of everything beneath them (nodeTotal), so the balance is checked from the leaves up.
2. The statement is a nested list inside a region named by the label. It is read-only, so the APG treeview pattern
   (which requires the tree keys for focus) is not used: a role tree with no keyboard behaviour would be a false
   promise.
3. A missing statement (root null) says there are no accounts; loading and error are a status region and an alert.

## Conflict and choice

Treeview gives expand and collapse with keys. The balance sheet here shows every level open, so no focusable control is
needed. If collapsing is added, the tree-grids record applies.

## Responsive behaviour

Root is an inline-size container named balance. From md each row has 8px block padding and nested groups are indented
16px; below md rows keep 4px.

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
- Carbon tree view (https://carbondesignsystem.com/components/tree-view/usage/): learned, not used.
- Investopedia balance sheet (https://www.investopedia.com/terms/b/balancesheet.asp): read as domain reference, not a
  design system.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No collapse or expand: all levels show. Collapsible groups would need the tree-grids keyboard contract.
- Nested totals are not checked against a stated subtotal.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
