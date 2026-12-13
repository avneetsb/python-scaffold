# Research: bento grids (tiles of mixed widths, spans bounded by the column count, source order, stacking on narrow containers)

Bead: scaffold-rx1.4.12.7 (catalog component Bento grids). Retrieved 2026-12-12: one full page read of the MDN grid basic
concepts page, one full read of the Microsoft Learn layout panels page, within the K3 budget.

## Sources and quotes

MDN CSS grid layout, basic concepts (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts):

- "Working from left to right, the first item is placed against column line 1, and spans to column line 4, which in our
  case is the far-right line on the grid."
- "It begins at row line 1 and ends at row line 3, therefore spanning two row tracks."
- the item box2 overlaps box1 and displays on top because it comes later in the source order (paraphrase)

Microsoft Learn, layout panels (read in full, 2026-12-12,
https://learn.microsoft.com/en-us/windows/apps/design/layout/layout-panels):

- the built-in XAML layout panels include RelativePanel, StackPanel, Grid, VariableSizedWrapGrid and Canvas (paraphrase)

## Findings and decision

1. Tile spans are set by `grid-column: span N` from md (640 CSS pixels). The span is bounded to 1 through the column
   count (`tileSpan`), so a tile never spans more columns than the grid has.
2. The grid is in source order (MDN): the tile order in the DOM is the reading order, so the tile array is the order a
   reader gets.
3. Below md the grid is one column and every tile spans one column, so no tile is hidden on a narrow container.
4. Each tile is at least 44 CSS pixels tall.
5. Empty, loading and error states are text, a status region and an alert region.

## Conflict and choice

- Variable-sized wrap panels (Microsoft's VariableSizedWrapGrid, named in the layout-panels page) versus a CSS grid with
  explicit spans: the CSS grid is used because it is in all three engines and needs no script.

## Responsive behaviour

- Root is an inline-size container named `bento`. The column count is set through `--bento-columns` and each tile's
  span through `--bento-span`; both apply at md.

## Dark-theme token mapping

- Tile labels use `--ds-text`; tile surfaces use the surface tokens.

## Browser notes

- CSS grid with `grid-column: span N` and custom properties: standard unprefixed properties.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12). Below those, the one-column base layout applies.

## Comparable systems surveyed

- Microsoft Learn layout panels (read in full, above).
- Not completed: two further bento or dashboard-grid systems were not read in full in this session.

## Gaps (named, not closed)

- Two further bento or dashboard-grid systems are not surveyed; this record is partial.
- Span behaviour across Chrome, Safari and Firefox is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
