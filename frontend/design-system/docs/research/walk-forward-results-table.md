# Research: walk-forward results table (one row per fold, out-of-sample only, rows fill in as folds finish)

Bead: scaffold-rx1.5.7.4 (catalog component Walk-forward results table). This record carries the sources of
docs/research/finance/fin-backtest-presentation.md (bead scaffold-rx1.1.21) and docs/research/finance/fin-backtest.md
(bead rs-fin-backtest). No new web retrieval was made for this leaf; the quotes below are copied from those two project
records and are cited to their URLs there.

## Sources and quotes

- Traderoid folds, https://traderoid.io/docs/components/wfa/folds: "Rows appear incrementally as each fold finishes" and
  each row shows the train bar range (in-sample optimisation) and the test range (out-of-sample).
- Strateda WFO analytics, https://www.strateda.com/docs/walk-forward-optimization/wfo-analytics: "The right panel shows
  the WFO Metrics Reference table at all times".
  performance exclusively on the basis of out-of-sample trading, on data other than those used to optimize the
  strategy."
- Palomar, https://bookdown.org/palomar/portfoliooptimizationbook/8.4-backtesting-market-data.html: a vanilla backtest
  "divides the available data into in-sample data and out-of-sample data".

## Findings and decision

1. One row per fold, with the fold number, its training range, its out-of-sample test range and its out-of-sample net P&L
   (Traderoid). Dates are ISO calendar days, so their text order is their time order.
2. Rows fill in as folds finish (Traderoid). A fold still running shows "Running" and no amount, and it is left out of
   the totals. The summary states how many folds have finished.
3. Only out-of-sample results are shown (Pardo; fin-backtest: in-sample and out-of-sample reported separately). A test
   range that starts inside its training range is reported as an overlap, and no results are shown for that run, because
   the number would be in-sample.
4. The summary gives the out-of-sample net P&L across finished folds, exact in minor units, and how many finished folds
   are positive.
5. The metrics reference stays visible beside the table (Strateda). In this component the summary line is that
   reference; a separate metrics panel is not built here.

## States

No folds: "No walk-forward folds to show." Folds that overlap their training ranges show an alert and no table. Loading and
error are announced in their own live regions.

## Keyboard and ARIA

The table has a caption that states that only out-of-sample results are shown, a header row with scope columns and a row
header for each fold. Status is a word ("Finished" or "Running"), so the state is not carried by colour.

## Responsive behavior

The root is an inline-size container named "walk-forward-results-table". The table scrolls horizontally inside its wrapper
when it is wider than the container. From the md breakpoint (640px) the cell text grows from text-xs to text-sm. Each row
keeps a 44 pixel minimum height.

## Dark-theme token mapping

Rules use --ds-border and text uses --ds-text. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- The per-window out-of-sample bar chart with a cumulative line (Strateda) is not built here. It is a chart over this
  table's data and belongs to the chart engine's series body.
- The fold table does not compute the folds: it displays the ranges and results it is given, and the walk-forward
  optimisation that produces them is outside this component.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
