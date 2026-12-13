# Research: masonry grids (tiles of uneven height in shortest-column order, column count bounded, stacking on narrow containers)

Bead: scaffold-rx1.4.12.6 (catalog component Masonry grids). Retrieved 2026-12-12: one full page read of the MDN flexbox
basic concepts page, one full read of the W3C WCAG 2.2 non-text content page, within the K3 budget.

## Sources and quotes

MDN flexible box layout, basic concepts (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts):

- "When working with flexbox you need to think in terms of two axes — the main axis and the cross axis."
- "Choose column or column-reverse and your main axis will run in the block direction, from the top of the page to the
  bottom."

W3C WCAG 2.2, Understanding non-text content (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html):

- "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose, except
  for the situations listed below."

## Findings and decision

1. Each new tile goes to the currently shortest column, in source order, so columns end at similar heights. This is the
   placement `masonryColumns` implements; it is a script, not a CSS masonry feature.
2. Each column is a flex column (main axis top to bottom, per MDN). From 640 CSS pixels (md), the columns sit side by
   side in a row; below md they stack, so a narrow container shows one column.
3. Tiles keep a 44 CSS pixel minimum height so a tile with a label stays touchable.
4. The column count is bounded to 1 to 6 (`masonryColumns`), and a non-finite count falls back to 3.
5. Empty, loading and error states are text, a status region and an alert region.

## Conflict and choice

- Native CSS masonry (grid-template-rows: masonry) versus script placement: native masonry was not checked against a
  support table in this session, so script placement is used. It works wherever flex layout works. Native masonry can
  replace it once its support in the three engines is recorded.
- Reading order follows column order when columns stack on narrow containers. Tiles carry their index (`Tile N`).

## Responsive behaviour

- Root is an inline-size container named `masonry`. Stacking below 640 CSS pixels, side by side from 640 CSS pixels (md).

## Dark-theme token mapping

- Tile text uses `--ds-text`; the tile surface uses the surface tokens. No brand hue on tiles.

## Browser notes

- Flex column and row layouts are standard unprefixed properties.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12). Below those, the stacked layout applies.

## Comparable systems surveyed

- Not completed. No masonry layout from a design system was read in full for this component in this session.

## Gaps (named, not closed)

- Three masonry or pin-board systems are not surveyed; this record is partial.
- Native CSS masonry support in Chrome, Safari and Firefox is not checked against a caniuse table in this session.
- Visual balance of columns with real content is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
