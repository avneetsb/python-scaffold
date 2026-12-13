# Research: correlation, spread and snapshot diff (completes the point-in-time comparison bead)

Bead: scaffold-rx1.1.22 (rs-fin-compare). Retrieved 2026-12-12 with web_search. Calls for this bead: one more call
(three queries), so two in total, within the K3 budget of 8. This record completes the three topics that fin-compare.md
left open.

## Sources and quotes

Correlation (this pass; learned, not used):

- OANDA Labs correlation, https://www.oanda.com/us-en/oanda-labs/correlation/: the values "are expressed in the numeric
  value in the range (-1,1) where: -1 = strong negative correlation".
- Mataf currency correlation, https://mataf.com/en/tools/correlation: "A value near +100 means the instruments move
  together, near -100 means they move in opposite directions, and near 0 means little to no linear relationship." The
  coefficient is "the standard Pearson coefficient over the returns of each instrument".
- Python Charts, https://www.pythoncharts.com/python/asset-correlation-heatmap-python/: "Correlate returns, not prices:
  price levels trend, so their correlation is mostly an accident of direction."

Spread (this pass; learned, not used):

- BackQuant spread, https://www.backquant.com/documentation/commands/spread: a relative-value view of "any two
  cross-asset markets as a ratio, difference, log ratio or z-score, with mean and standard deviation bands, and where
  the pair sits now against its own range."
- BackQuant pairs scanner, https://www.tradingview.com/script/KqaBeQd0-Pairs-Trading-Scanner-BackQuant/: a rolling
  correlation "checks if the pair is moving together enough to be tradable".
- QuantRocket lecture,
  https://www.quantrocket.com/codeload/quant-finance-lectures/quant_finance_lectures/Lecture42-Introduction-to-Pairs-Trading.ipynb.html:
  "The absolute spread isn't very useful in statistical terms", and the hedge coefficient comes from a linear regression
  ("Engle-Granger method").

Snapshot diff (this pass; learned, not used):

- Skyvia,
  Changed view allows you to compare data in different snapshots and see changes between".
- Y42 data diff, https://www.y42.com/blog/data-diff: a diff "identif[ies] changes at the row and column level—whether
  they're updates, deletions, or additions."
  that manual review misses."

## Findings and decision

1. Correlation (correlation-matrix bead): a matrix heatmap over returns, never prices (Python Charts). The scale is
   fixed at -1 to +1 with a diverging palette, and each cell shows its signed value so colour is not the only cue
   (OANDA, Mataf). The method is Pearson and linear only, which is stated on the chart (Mataf). A rolling correlation
   shows whether a pair stays related over time (BackQuant).
2. Spread (spread-view bead): the spread is a choice of ratio, difference, log ratio, or z-score, shown with mean and
   standard deviation bands and the current position against the pair's own range (BackQuant). The raw price difference
   is not shown alone, because it is not meaningful statistically (QuantRocket). A hedge coefficient, when used, comes
   from a stated regression (QuantRocket).
3. Snapshot diff (snapshot-diff bead): two dated snapshots are compared row by row and column by column, with each
   change tagged as added, removed, or updated (Y42). A changed-only view is the default, with an all-rows view
   available (Skyvia). Figure and formula changes are listed explicitly (LineDiff).

## Comparable systems surveyed (learned, not used)

- OANDA Labs, Mataf (correlation); BackQuant, a TradingView pairs scanner and QuantRocket (spread); Skyvia, Y42,
  LineDiff (diff). These are trading tools, data platforms and analysis tools. None is a design system; the deviation is
  stated here.

## Gaps (named, not closed)

- Window length for rolling correlation and the z-score thresholds are not sourced; they are parameters to set in the
  beads with their own tests.
- The Pearson coefficient is linear and assumes stable relationships; the record does not claim it captures non-linear
  dependence.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
