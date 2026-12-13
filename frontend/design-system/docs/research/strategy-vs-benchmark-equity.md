# Research: strategy vs benchmark equity (one time axis, labelled lines, exact comparison table)

Bead: scaffold-rx1.5.7.2 (catalog component Strategy vs benchmark equity). This record carries the sources of
docs/research/finance/fin-backtest-presentation.md (bead scaffold-rx1.1.21). No new web retrieval was made for this leaf;
the quotes below are copied from that project record and are cited to their URLs there.

## Sources and quotes

- FinLab report, https://studio.finlab.finance/en/docs/reference/report: "The report shows: Equity curve (strategy vs
  benchmark), Drawdown curve, Performance metrics table (annualized return, Sharpe ratio, max drawdown, etc.)"
- Backtest Labs Execution Snapshot, https://www.backtestlabs.com/docs/charts/charts-returns: "A table at the bottom
  compares the strategy with each benchmark."
- Project record fin-backtest-presentation (docs/research/finance/fin-backtest-presentation.md), finding 2: strategy and
  benchmark share one axis and are labelled, and the benchmark comparison table sits below the chart.

## Findings and decision

1. One axis (FinLab): the strategy and the benchmark are drawn on one equity axis, so their gap is read directly.
   Times are placed by their value on the time axis, so an uneven spacing of points is not hidden.
2. Labelled lines (fin-backtest-presentation, finding 2): the strategy is a solid line and the benchmark a dashed line,
   with a text legend, so the two are told apart without color alone.
3. Exact comparison table (Backtest Labs): below the chart, one row per point with the strategy, the benchmark and their
   difference, all exact in minor units and shown with a sign. The summary line gives the last values and their
   difference in words.
4. Same time base: a benchmark whose times differ from the strategy's is not drawn, and an alert says so. The benchmark
   shares the equity time base by the schema's rule (finance/backtest.ts, BacktestRun.benchmark).
5. No benchmark: the strategy is drawn alone and the benchmark columns read n/a, rather than zero.

## States

No run: "No backtest run to compare." A run that fails the schema, or whose benchmark is on another time base, shows an
alert and no chart. Loading and error are announced in their own live regions.

## Keyboard and ARIA

The chart is an image with a label that names the strategy and the benchmark and their line styles. The comparison is a
table with a caption and column headers. The legend is text.

## Responsive behavior

The root is an inline-size container named "strategy-vs-benchmark-equity". The chart scales to the container width; from
the md breakpoint (640px) its labels grow from text-xs to text-sm.

## Dark-theme token mapping

The strategy line uses --ds-color-brand-600, visible in both themes. The benchmark line and the axis labels use
--ds-text-muted, and the grid uses --ds-border. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- The drawdown curve under the equity curve, which the research places on the same time axis, is not drawn. It is covered
  by the run summary's deepest fall and by the replay scrubber's fall at each point, and a drawn drawdown series is not
  built here.
- The colour contrast of the benchmark line against the surface is not checked here; that belongs to the color (contrast)
  kernel check.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
