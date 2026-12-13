# Research: tree grids (a hierarchy whose branches open and close, with the APG treeview keys and one tab stop)

Bead: scaffold-rx1.4.13.4 (catalog component Tree grids). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG treeview pattern (https://www.w3.org/WAI/ARIA/apg/patterns/treeview/):

- "When focus is on a closed node, opens the node; focus does not move."
- "When focus is on a open node, moves focus to the first child node."

WAI-ARIA APG treegrid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/):

- "If focus is on a collapsed row, expands the row."
- "If focus is on an expanded row, collapses the row."

MUI X Data Grid tree data (https://mui.com/x/react-data-grid/tree-data/):

- "Use tree data to render rows with parent-child relationships in the Data Grid."

Carbon Design System tree view (https://carbondesignsystem.com/components/tree-view/usage/):

- "When focus is on a closed node, opens the node; focus does not move."

## Findings and decision

1. The component uses the APG treeview pattern (role tree, treeitem, aria-level, aria-expanded) and not treegrid.
   Treegrid is for rows with several cells; each node here has one label, so treeview is the fitting pattern.
2. Keys: Down and Up move one visible item without wrapping; Home and End go to the first and last visible item; Right
   opens a closed branch or moves to its first child; Left closes an open branch or moves to the parent.
3. One item is in the tab order (roving tabindex). Visible items are computed from the expanded set, so a collapsed
   branch's children are not in the DOM.
4. Each node is a button of at least 44 by 44 CSS pixels.

## Conflict and choice

APG treegrid moves focus through cells; the tree here has no cells, so treeview is used. Mouse click and keyboard both
change the same expanded set.

## Responsive behaviour

Root is an inline-size container named treegrids. From md the row padding grows to 4px block and the buttons get 12px
inline padding; children are indented by depth through inline padding.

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
- GitHub Primer tree view (https://primer.style/product/components/tree-view/): learned, not used.
- MUI X tree data (https://mui.com/x/react-data-grid/tree-data/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- Type-ahead letter navigation and the optional Shift and Control selection keys in APG treeview are not implemented.
- Enter activates the node by its native button behaviour only; no custom default action.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
