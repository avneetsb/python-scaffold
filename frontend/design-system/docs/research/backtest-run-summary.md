# Research: backtest run summary (one screen before any chart: period, start and end equity, headline metrics, protocol)

Bead: scaffold-rx1.5.7.1 (catalog component Backtest run summary). This record carries the sources of
docs/research/finance/fin-backtest-presentation.md (bead scaffold-rx1.1.21) and docs/research/finance/fin-backtest.md
(bead rs-fin-backtest). No new web retrieval was made for this leaf; the quotes below are copied from those two project
records and are cited to their URLs there.

## Sources and quotes

- FinLab report, https://studio.finlab.finance/en/docs/reference/report: "The report shows: Equity curve (strategy vs
  benchmark), Drawdown curve, Performance metrics table (annualized return, Sharpe ratio, max drawdown, etc.)"
- Backtest Labs Execution Snapshot, https://www.backtestlabs.com/docs/charts/charts-returns: "The Execution Snapshot is a
  single-screen summary of the run. It is there to tell you quickly how the strategy did before you open any charts."
  and "A table at the bottom compares the strategy with each benchmark."
- Strateda Backtest Analytics, https://www.strateda.com/docs/backtesting/backtest-analytics: "Is the result consistent
  with an edge, or could it be luck? Is it stable or decaying?"
- ML for Trading, https://ml4trading.io/third-edition/chapters/16_strategy_simulation/: a backtest protocol "defines six
  required protocol components -- signal timing, rebalancing frequency, position sizing, order types, cost model, and
  constraints".
- Project record fin-backtest (docs/research/finance/fin-backtest.md): "A run without them is not comparable and is not
  shown side by side."

## Findings and decision

1. One screen first (Backtest Labs): the summary is a single screen with the run id, the period, the start and end
   equity, the change, and the headline figures, before any chart. The component's first line states the run and its
   period in words.
2. Headline figures are exact (decision D8). Start and end equity, the change and the closed-trade net are integer minor
   units. The change percent is the change in basis points of the start, rounded half away from zero. The deepest fall
   from the running peak is computed from the equity series (finance/backtest.ts, equityDrawdowns), with the peak it fell
   from and the day it reached its low.
3. Win rate is the share of closed trades with a positive net P&L (finance/metrics.ts, winRate), shown as a percent.
4. The benchmark appears as its own change, from the same time base. A benchmark on another time base is reported as
   such and not compared (finance/backtest.ts, BacktestRun.benchmark).
5. The protocol is listed by key, sorted, so two runs can be checked for comparability (ML for Trading). A run that fails
   validateRun shows its problems and no figures (fin-backtest).

## States

No run: "No backtest run to summarize." Loading and error are announced in their own live regions. A run that fails the
schema shows an alert with each problem in full. A run with no equity fall shows "None: equity never fell below its
peak."

## Keyboard and ARIA

The summary is read-only. It is a section with the label "Backtest run summary". Figures are a description list. The
parameters are a list with the label "Run parameters".

## Responsive behavior

The root is an inline-size container named "backtest-run-summary". The description list wraps in a row; from the md
breakpoint (640px) the gap grows from space-2 to space-3 and space-4 to space-6.

## Dark-theme token mapping

Labels use --ds-text-muted and values --ds-text with weight semibold. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Annualized return and Sharpe ratio, which FinLab lists, are not shown. They need a period-length and a return-series
  convention that is not in the schema; they are a later decision, not a silent omission.
- The summary checks structure (validateRun), not the statistical validity of the run (scaffold-rx1.2.26 gap).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
