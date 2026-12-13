# Research: parameter sweep heatmap (two-parameter grid, worst, median and best together, sign in the label)

Bead: scaffold-rx1.5.7.3 (catalog component Parameter sweep heatmap). This record carries the sources of
docs/research/finance/fin-backtest-presentation.md (bead scaffold-rx1.1.21). No new web retrieval was made for this
leaf; the quotes below are copied from that project record and are cited to their URLs there.

## Sources and quotes

- backtesting.py, https://kernc.github.io/backtesting.py/doc/examples/Parameter%20Heatmap%20&%20Optimization.html: a grid
  search "selects the combination that performs best".
- Strateda parameter heatmap, https://www.strateda.com/docs/parameter-optimization/parameter-heatmaps: "each cell
  represents one parameter combination and its color intensity corresponds to the Sharpe ratio" and "A single 'best'
  number" hides the structure.
- Traderoid heatmap, https://traderoid.io/docs/components/backtesting/heatmap: colour runs "from red (worst) through
  neutral to green (best)" and the heatmap "requires at least one swept parameter".

## Findings and decision

1. A two-parameter sweep is a heatmap: columns are the first parameter, rows the second, and each cell is one parameter
   combination (Strateda).
2. The best single value is never shown alone (Strateda: "A single 'best' number" hides the structure). The summary gives
   the worst, the median and the best result together, in exact minor units with a sign.
3. Colour runs from zero, which is neutral, to the largest magnitude, through a loss (danger) and a gain (success) hue
   (Traderoid: worst to neutral to best). A zero result has no hue. Strength is 20 + 80 times the magnitude over the
   largest magnitude, rounded; a combination with no result is blank, not zero.
4. The sign is in the cell label, so colour is not the only cue (fin-charting accessibility rule, cited in the project
   record fin-backtest-presentation.md).
5. A combination given twice is reported and no results are shown, because a repeat would overwrite a result.
6. The metric is net P&L in minor units. Sharpe, which Strateda uses, is a ratio that is not an exact money total, so it
   is not the default here; a caller that sweeps a ratio names it in the caption.

## States

No combinations: "No parameter combinations to map." A repeated combination shows an alert and no table. Loading and error
are announced in their own live regions.

## Keyboard and ARIA

The heatmap is a table with a caption that names the metric, the columns and the rows. Each cell has a title with its
parameter values and exact result. Blank cells are marked with data-state="empty" and the title "No result".

## Responsive behavior

The root is an inline-size container named "parameter-sweep-heatmap". The table scrolls horizontally inside its wrapper
when it is wider than the container. From the md breakpoint (640px) the cell text grows from text-xs to text-sm. Each cell
keeps a 44 pixel minimum height.

## Dark-theme token mapping

Cell tints use color-mix of --ds-color-success-500 or --ds-color-danger-500 with --ds-surface, so they flip with the
surface. Cell text is --ds-text. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- The diverging palette is not checked for colour-vision deficiency here; that belongs to the a11y research (named in
  fin-backtest-presentation.md).
- A sweep over three or more parameters is not modelled; the component takes two.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
