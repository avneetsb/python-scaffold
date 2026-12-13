# Research: backtest result presentation (run summary, equity vs benchmark, parameter sweep, walk-forward, replay)

Bead: scaffold-rx1.1.21 (spike, reopened 2026-12-12). Retrieved 2026-12-12 with web_search. Calls for this bead: two
(three queries in one call, then this run), within the K3 budget of 8.

## Sources and quotes

Run summary and equity against benchmark (this pass; learned, not used):

- FinLab report, https://studio.finlab.finance/en/docs/reference/report: "The report shows: Equity curve (strategy vs
  benchmark), Drawdown curve, Performance metrics table (annualized return, Sharpe ratio, max drawdown, etc.)"
- Backtest Labs Execution Snapshot, https://www.backtestlabs.com/docs/charts/charts-returns: "The Execution Snapshot is
  a single-screen summary of the run. It is there to tell you quickly how the strategy did before you open any charts."
  and "A table at the bottom compares the strategy with each benchmark."
- Strateda Backtest Analytics, https://www.strateda.com/docs/backtesting/backtest-analytics: the analytics answer "Is
  the result consistent with an edge, or could it be luck? Is it stable or decaying?"

Parameter sweep (this pass; learned, not used):

- backtesting.py, https://kernc.github.io/backtesting.py/doc/examples/Parameter%20Heatmap%20&%20Optimization.html: a
  grid search "selects the combination that performs best".
- Strateda parameter heatmap, https://www.strateda.com/docs/parameter-optimization/parameter-heatmaps: "each cell
  represents one parameter combination and its color intensity corresponds to the Sharpe ratio" and "A single 'best'
  number" hides the structure.
- Traderoid heatmap, https://traderoid.io/docs/components/backtesting/heatmap: colour runs "from red (worst) through
  neutral to green (best)" and "requires at least one swept parameter".

Walk-forward (this pass; learned, not used):

- Traderoid folds, https://traderoid.io/docs/components/wfa/folds: "Rows appear incrementally as each fold finishes" and
  each row shows the train bar range (in-sample optimisation) and the test range (out-of-sample).
- Strateda WFO analytics, https://www.strateda.com/docs/walk-forward-optimization/wfo-analytics: "The right panel shows
  the WFO Metrics Reference table at all times".
- Strateda per-window OOS, https://www.strateda.com/docs/walk-forward-optimization/per-window-oos-performance: "It shows
  the OOS return for each individual window as a bar (green for positive, red for negative), with a cumulative line
  overlay".

## Findings and decision

1. Run summary first (presentation-summary bead): a single screen with start and end value, period, equity against
   benchmark, and the headline metrics, before any chart (Backtest Labs). The metrics table names annualised return,
   Sharpe, and max drawdown (FinLab). The drawdown series sits under the equity curve on the same time axis (FinLab).
2. Equity against benchmark (presentation-equity bead): strategy and benchmark share one axis and are labelled, and the
   benchmark comparison table sits below the chart (Backtest Labs).
3. Parameter sweep (presentation-sweep bead): a two-parameter sweep is a heatmap, and the best single value is never
   shown alone (Strateda). Colour runs from worst to best through a neutral midpoint (Traderoid). The sign is also in
   the cell label, so colour is not the only cue, which follows the accessibility rule in fin-charting.
4. Walk-forward (presentation-walkforward bead): the fold table lists each fold with its train and test ranges and fills
   in as folds finish (Traderoid). The out-of-sample chart shows only out-of-sample returns, one bar per window with a
   cumulative line, which is the view that matches live deployment (Strateda). The metrics reference is kept visible
   beside the charts (Strateda).
5. Replay: not sourced in this record (see gaps).

## Comparable systems surveyed (learned, not used)

- FinLab, Backtest Labs, Strateda, backtesting.py, Traderoid. These are backtesting products and open-source libraries,
  the right comparators for result presentation. None is a design system; the deviation is stated here.

## Gaps (named, not closed)

- Replay (stepping through a run bar by bar) has no source in this record. It needs its own search before the replay
  presentation is specified.
- The diverging colour palette for the heatmap is not checked for colour-vision deficiency here; that belongs to the
  a11y research.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
