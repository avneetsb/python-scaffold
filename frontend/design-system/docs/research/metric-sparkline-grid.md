# Research: metric sparkline grid (several metrics side by side, one sparkline each, figures in text)

Bead: scaffold-rx1.5.8.4 (Build Metric sparkline grid, family 5-8). Sources were retrieved on 2026-12-12 in
scaffold-rx1.1.22 and are recorded in docs/research/finance/fin-compare.md and fin-compare-extra.md. The quotes below
are
copied from those records and were not re-fetched in this leaf.

## Sources and quotes

- Stock Rover table, https://www.stockrover.com/comparing-investments-in-the-table-transcript/: "Each row is a ticker
  or
  data set. Each column is a metric."
- Venkatesh Prasad comparison dashboard, https://venkateshux.com/portfolio/stock-comparison-dashboard/: a comparison
  of
  stocks "side by side -- fast, clean, and context-rich".
- W3C WCAG 2.2, Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not used as the
  only
  visual means of conveying information".

## Findings and decision

1. Metrics sit side by side in one grid, not across tabs (Venkatesh Prasad). Each metric is one cell with its name,
   its
   latest value and its move (Stock Rover's one-metric-per-column idea, here one metric per cell).
2. Each cell's sparkline has a description with the point count, the latest value and the move from the first value,
   in
   words with exact integers. The trend is therefore not carried by the line alone (WCAG Use of Color).
3. Values are integers in the metric's own unit (minor units, counts or basis points), so every figure is exact
   (decision
   D8). No float arithmetic is used for a figure.
4. The grid is one column on narrow containers and two from the md breakpoint (640 px).

## States

A metric with no values shows "no value" as its latest and "no values" as its move, and no line is drawn.

## Keyboard and ARIA

No control. Each sparkline is a role img named by its description. Cells are list items inside the region named by the
title.

## Responsive behavior

Inline-size container named "metric-sparkline-grid"; the grid changes from one column to two at the md breakpoint
(640 px), measured on the container, not the viewport.

## Dark-theme token mapping

The line uses --ds-color-brand-600; text uses --ds-text and --ds-text-muted; cell borders use --ds-border. The light
and dark
stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- No axis or gridline is drawn. The figures are read from the text, so the sparkline is a shape only.
- The sparkline is scaled to each metric's own range, so two sparklines cannot be compared by height.
- Metric definitions (what a win rate or drawdown is) are the metrics beads' concern (fin-pnl), not restated here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
