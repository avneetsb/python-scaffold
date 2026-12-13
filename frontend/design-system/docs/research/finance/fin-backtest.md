# Research: historical and backtesting analysis (point-in-time data, survivorship, walk-forward, cost model)

Bead: rs-fin-backtest (see plan ids file). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three
queries), within the K3 budget of 8.

## Sources and quotes

Pitfalls and point-in-time data (this pass; learned, not used):

- Palomar, Portfolio Optimization, https://portfoliooptimizationbook.com/book/8.2-seven-sins.html: "Practitioners tend
  to backtest investment strategies using only those companies that are currently in business and still performing
  well", which ignores delisted names (survivorship bias).
- Foxholm Financial, https://foxholm.com/q/concepts/backtesting-pitfalls/: "A well-constructed backtest simulates what a
  trader would have experienced in real time, using only information that was available at each decision point." and
  "These biases almost always push results in the same direction".
- ML for Trading, https://ml4trading.io/third-edition/chapters/16_strategy_simulation/: a backtest protocol "defines six
  required protocol components -- signal timing, rebalancing frequency, position sizing, order types, cost model, and
  constraints".

Walk-forward and out-of-sample (this pass; learned, not used):

performance exclusively on the basis of out-of-sample trading, on data other than those used to optimize the
strategy."
testing, the resampling method, and Monte Carlo".

- Palomar, https://bookdown.org/palomar/portfoliooptimizationbook/8.4-backtesting-market-data.html: a vanilla backtest
  "divides the available data into in-sample data and out-of-sample data".

Transaction costs (this pass; learned, not used):

percentage of the trade price." with separate slippage and commission components.

- Qlumina, https://qlumina.com/library/transaction-costs-and-slippage-in-backtests: explicit costs "should be taken from
  the actual schedule the account would face, not from a rule of thumb."
  flat per-trade cost is is a rough approximation for slippage and market impact (paraphrase)

## Findings and decision

1. Point-in-time data only (backtest-data bead): the replay sees only information available at each decision time, and
   delisted instruments stay in the universe (Palomar, Foxholm).
2. Protocol per run (backtest-protocol bead): each run records signal timing, rebalancing frequency, position sizing,
   order types, the cost model, and constraints (ML for Trading). A run without them is not comparable and is not shown
   side by side.
3. Out-of-sample reporting (backtest-walk-forward bead): in-sample and out-of-sample results are reported separately,
   and walk-forward is the default validation (Pardo, Palomar). Resampling and Monte Carlo are offered as checks, not
   replacements (Joubert et al.).
4. Costs (backtest-cost-model bead): costs apply on each leg, with commission, slippage and statutory fees as separate
   lines (Stretus). Commission and fees come from the account's fee schedule, not a rule of thumb (Qlumina). A flat
   per-trade cost is not used as the only model because it ignores slippage (QuantStart).

## Comparable systems surveyed (learned, not used)

- Portfolio Optimization book, Foxholm, ML for Trading (backtest method); Wiley/Pardo and SSRN/Joubert (walk-forward);
  Stretus and Qlumina (cost models). These are quantitative-finance references and backtesting products. None is a
  design system; the deviation is stated here.

## Gaps (named, not closed)

- Monte Carlo and resampling parameters (number of runs, seed policy) are not sourced here; they are set in the backtest
  bead with their own check.
- Statutory fee rates are jurisdiction-specific and are not sourced; they come from the fee schedule input, not from
  this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
