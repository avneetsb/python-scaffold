# Research: correlation matrix (pairwise correlation of returns, signed value in each cell)

Bead: scaffold-rx1.5.8.5 (Build Correlation matrix, family 5-8). Sources were retrieved on 2026-12-12 in
scaffold-rx1.1.22
and are recorded in docs/research/finance/fin-compare-extra.md. The quotes below are copied from that record and were
not
re-fetched in this leaf.

## Sources and quotes

- OANDA Labs correlation, https://www.oanda.com/us-en/oanda-labs/correlation/: the values "are expressed in the
  numeric
  value in the range (-1,1) where: -1 = strong negative correlation".
- Mataf currency correlation, https://mataf.com/en/tools/correlation: "A value near +100 means the instruments move
  together, near -100 means they move in opposite directions, and near 0 means little to no linear relationship." The
  coefficient is "the standard Pearson coefficient over the returns of each instrument".
- Python Charts, https://www.pythoncharts.com/python/asset-correlation-heatmap-python/: "Correlate returns, not
  prices:
  price levels trend, so their correlation is mostly an accident of direction."
- W3C WCAG 2.2, Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not used as the
  only
  visual means of conveying information".

## Findings and decision

1. The matrix correlates returns, never prices (Python Charts). The inputs are periodic returns, one series per
   instrument, of equal length.
2. The coefficient is Pearson's, linear only, and the caption says so (Mataf). Pearson's standard formula is the one
   in
   the preset, checked by a hand-worked fixture (0.80 for x = 1, 2, 3, 4 and y = 1, 3, 2, 4).
3. The scale is fixed at -1 to 1 (OANDA). The signed value to two places is written in each cell, so the reading does
   not depend on color, and no color is used (WCAG Use of Color).
4. A flat series has no variance, so its coefficient is undefined; its cells read n/a, not 0.00.
5. The matrix is symmetric with a unit diagonal. Each cell carries its row and column labels as data attributes.

## States

Fewer than two points, mismatched lengths, or a flat series give n/a in the affected cells. The empty input renders a
caption with zero periods and an empty table body.

## Keyboard and ARIA

Read-only table with a caption, column headers scoped to columns, and row headers scoped to rows. Each cell carries
its
row and column labels in data attributes for the tests; the text is the value.

## Responsive behavior

Inline-size container named "correlation-matrix"; cell padding widens at the md breakpoint (640 px).

## Dark-theme token mapping

Text uses --ds-text and --ds-text-muted; cell borders use --ds-border. There is no color coding. The light and dark
stories
set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- No rolling correlation window is built. The window and its length are a parameter for a later bead with its own
  test.
- The coefficient is linear and assumes a stable relationship. The matrix does not claim to capture non-linear
  dependence.
- No significance test is shown.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
