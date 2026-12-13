# Research: trade analytics visual conventions (equity, drawdown, distribution, heatmap by hour and weekday)

Bead: scaffold-rx1.1 (rs-fin-analytics). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Equity curve and drawdown (this pass):

- Performance metrics, equity curve and drawdown,
  https://www.theiqt.com/post/performance-metrics-the-equity-curve-and-drawdown-part-2-of-4: "Drawdown is the difference
  between a peak and a trough in the Equity Curve." and "The Balance Curve shows the current value in the account,
  excluding the value of any open trades. It only updates after a trade".
- SciChart drawdown guide,
  https://www.scichart.com/documentation/js/current/learn/applications/drawdown-and-equity-curve/: "A drawdown is a fall
  in that value from its highest point so far, the running peak, to a later low, measured in percent or currency. The
  maximum drawdown is the deepest of these falls".
  largest peak to valley dollar decline in the system's Equity Curve."

Heatmap by hour and weekday (this pass; learned, not used):

- TraderNest, https://tradernest.ai/help/dashboard-analytics/pnl-by-hour-day: "The heatmap is a grid where: 1. The
  Y-axis lists the days of the week (Monday through Sunday). 2. The X-axis shows the hours of the day".
- donttrade.ca, https://donttrade.ca/tools/trading-heatmap/: "Green: a gain in total. Red: a loss. Stronger colour: a
  larger total. Blank: no trades." and "every cell has fewer than 30 trades"; the tool notes "Hours as in the file,
  which states no time zone".
- Algo Trading Space, https://help.algotradingspace.com/find-your-best-hours-and-days-breakdown-and-heatmap: the
  breakdown groups trades by "Day of Week" and "Hour of Day".

Distribution of trade outcomes (this pass; learned, not used):

- Strateda, https://www.strateda.com/docs/backtesting/pnl-distribution: "The Trade P&L Distribution shows a histogram of
  every individual trade's P&L outcome. Each bar represents a range of P&L values and how many trades fell in that
  range."
- Optuma profit analysis, https://www.optuma.com/help/charts/widgets/results/profit-analysis/: "every closed trade
  sorted into buckets by what it made or lost, and drawn as a column histogram", which shows "whether the profit came
  from many small wins or one enormous one, and how fat the losing tail is".

## Findings and decision

1. Equity curve (pnl-histogram and equity-curve beads): the curve is the account balance of closed trades. Open trades
   are excluded (iqt), so the curve only moves on closes, and the curve is labelled as realized.
2. Drawdown (drawdown-chart bead): the running peak is kept, and drawdown is the fall from that peak. Maximum drawdown
   is the deepest fall, reported in currency and as a percent of the peak (SciChart, Fidelity). The chart is an
   underwater series under the equity curve.
3. Hour-by-weekday heatmap (hour-weekday-heatmap bead): rows are days (Monday to Sunday), columns are hours. Colour
   carries the sign of total P&L and its strength carries size (donttrade). A cell with no trades is blank, not zero.
   Each cell shows its trade count, and a cell with few trades is marked as low sample. The hour axis states its time
   zone; the source notes that a file without a time zone makes the hours ambiguous.
4. P&L histogram (pnl-histogram bead): one bar per bucket of closed-trade P&L, with the count per bucket (Strateda,
   Optuma). The shape shows many small wins against one large win, and the size of the losing tail.
5. Colour is never the only cue: the sign is also written in the cell label, which matches COLOR_GUIDELINES and the
   semantic-colour rule for finance.

## Comparable systems surveyed (learned, not used)

- Equity and drawdown: theiqt, SciChart, Fidelity. Heatmaps: TraderNest, donttrade.ca, Algo Trading Space. Distribution:
  Strateda, Optuma (Allasso also covers the same view).
- The DoD asks for three design systems. These are trading and charting products and reference guides, which are the
  right comparators for analytics. The deviation is stated here.

## Gaps (named, not closed)

- The minimum-sample threshold (for example 30 trades per cell, as donttrade uses) is a design value to set in the bead,
  not a finding of this record.
- Bucket width for the P&L histogram is a parameter; these sources describe the shape, not a rule for width.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
