# Research: expandable nested tables (rows that open to reveal sub-rows, with the parent showing the total of its children)

Bead: scaffold-rx1.4.13.5 (catalog component Expandable nested tables). Retrieved 2026-12-12: each page below was
fetched in full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

MUI X Data Grid tree data (https://mui.com/x/react-data-grid/tree-data/):

- "Use tree data to render rows with parent-child relationships in the Data Grid."

MDN details element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details):

- "creates a disclosure widget in which information is visible only when the widget is toggled into an open state."

WAI-ARIA APG treegrid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/):

- "If focus is on a collapsed row, expands the row."

Carbon Design System tree view (https://carbondesignsystem.com/components/tree-view/usage/):

- "When focus is on an open node, moves focus to the first child node."

MDN th element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th):

- "The exact nature of this group is defined by the scope and headers attributes."

## Findings and decision

1. Each parent row has a disclosure button with aria-expanded. Children are inserted as rows directly under the parent,
   so the table stays a flat table of rows with a visible hierarchy through indentation.
2. The parent's total is its own amount plus every descendant's; a non-finite amount counts as zero.
3. The native details element was not used: it would wrap the child table in a second element, which breaks the
   one-table row structure that the totals rely on.
4. Empty, loading and error states are text and a status region.

## Conflict and choice

MUI X tree data and the APG treegrid use arrow keys; this preset uses buttons, which are keyboard-operable with Enter
and Space, so the arrow-key contract is not adopted (see gaps).

## Responsive behaviour

Root is an inline-size container named nested. From md the cell padding grows to 12px and the disclosure buttons keep a
44px minimum; indentation is 12px per depth level.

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
- MUI X tree data (https://mui.com/x/react-data-grid/tree-data/): learned, not used.
- Carbon tree view (https://carbondesignsystem.com/components/tree-view/usage/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No aria-controls links the button to its sub-rows; the sub-rows are inserted in the same table.
- Arrow-key tree navigation is not implemented; buttons are the only focus stops.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
