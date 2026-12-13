# Research: hour by weekday performance heatmap (net P&L by weekday and hour)

Bead: scaffold-rx1.5.3.5 (Build Hour by weekday performance heatmap, hour-weekday-heatmap); parent rx1.1.17 research.
Sources fetched with curl on 2026-12-12 (this pass) and finance sources carried from the finance records.

## Sources and quotes

Fetched this pass:

- WCAG 1.4.1 Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not the only way
  of distinguishing information."
- WCAG 4.1.3 Status Messages, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html: "status messages can
  be programmatically determined through role or properties such that they can be presented to the user by assistive
  technologies without receiving focus."
- MDN table element, https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table: "The <table> HTML element
  represents tabular data—that is, information presented in a two-dimensional table comprised of rows and columns of
  cells containing data."
- APG table pattern, https://www.w3.org/WAI/ARIA/apg/patterns/table/: "If there is an element in the user interface
  that serves as a label for the table, aria-labelledby is set on the table element"
- MDN @container, https://developer.mozilla.org/en-US/docs/Web/CSS/@container: "The condition is evaluated when the
  queried container size, <style-feature>, or scroll-state changes."
- Carbon Data table, https://carbondesignsystem.com/components/data-table/usage/: "Data tables are used to organize
  and display data efficiently."
- Chakra UI Table, https://chakra-ui.com/docs/components/table: "Caption component to add a caption to the table."
- Ant Design Table, https://ant.design/components/table: "Use sorter to make a column sortable."
- Ant Design Statistic, https://ant.design/components/statistic: "Display statistic number."
- Chakra UI Stat, https://chakra-ui.com/docs/components/stat: "Used to display a statistic with a title and value."
- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Tile text can vary based on the content."
- Carbon Charts overview, https://carbondesignsystem.com/data-visualization/overview/: the chart type list includes
  "Gauge Histogram Line".
- Wikipedia Histogram, https://en.wikipedia.org/wiki/Histogram: "Graphical representation of the distribution of
  numerical data"
- Wikipedia Scatter plot, https://en.wikipedia.org/wiki/Scatter_plot: "is a type of plot or mathematical diagram using
  Cartesian coordinates to display values for typically two variables"
- Wikipedia Heat map, https://en.wikipedia.org/wiki/Heat_map: "is a two-dimensional data visualization technique that
  represents the magnitude of individual values within a dataset as a color"

Carried from `docs/research/finance/fin-analytics.md` and `fin-pnl.md` (retrieved 2026-12-12 with web_search; not
re-fetched in this pass):

- theiqt, https://www.theiqt.com/post/performance-metrics-the-equity-curve-and-drawdown-part-2-of-4: "The Balance
  Curve shows the current value in the account, excluding the value of any open trades. It only updates after a trade"
- SciChart drawdown guide,
  https://www.scichart.com/documentation/js/current/learn/applications/drawdown-and-equity-curve/: "A drawdown is a
  fall in that value from its highest point so far, the running peak, to a later low, measured in percent or currency.
  The maximum drawdown is the deepest of these falls"
  largest peak to valley dollar decline in the system's Equity Curve."
- Strateda P&L distribution, https://www.strateda.com/docs/backtesting/pnl-distribution: "The Trade P&L Distribution
  shows a histogram of every individual trade's P&L outcome. Each bar represents a range of P&L values and how many
  trades fell in that range."
- Optuma profit analysis, https://www.optuma.com/help/charts/widgets/results/profit-analysis/: "every closed trade
  sorted into buckets by what it made or lost, and drawn as a column histogram"
- TraderNest, https://tradernest.ai/help/dashboard-analytics/pnl-by-hour-day: "The Y-axis lists the days of the week
  (Monday through Sunday)."
- donttrade.ca, https://donttrade.ca/tools/trading-heatmap/: "Blank: no trades." and "every cell has fewer than 30
  trades"
- Algo Trading Space, https://help.algotradingspace.com/find-your-best-hours-and-days-breakdown-and-heatmap: the
  breakdown groups trades by "Day of Week" and "Hour of Day"
- iamforextrader MAE and MFE, https://iamforextrader.com/en/guides/mae-mfe/: "MAE measures the largest observed move
  against a position from its entry; MFE measures the largest observed move in its favor. Both use only the interval
  while the position is open." and "MAE and MFE are nonnegative magnitudes; the final gross movement keeps its sign."
- Foliograph MAE and MFE glossary, https://foliograph.ch/en/glossary/mae-mfe: "For a long position the MAE is the
  distance from the entry price to the lowest price during the trade, the MFE the distance to the highest price."

## Comparable systems surveyed (learned, not used)

- TraderNest, donttrade.ca and Algo Trading Space (carried): hour by weekday heatmaps in trading products; the rules
  used are the row order, the blank cell and the time zone.
- Carbon Charts overview (fetched): the chart type list names the chart families a design system supplies; no heatmap
  page was found at the Carbon data-visualization URL (404 in this pass).
- Wikipedia Heat map (fetched): "is a two-dimensional data visualization technique that represents the magnitude of
  individual values within a dataset as a color".

## Findings and decision

1. Rows are Monday to Sunday and columns are hours (TraderNest: "The Y-axis lists the days of the week (Monday through
   Sunday)."). The data uses 0 for Sunday, as in `instrument.ts`; the row order is a display choice.
2. The hour axis states its time zone in the caption and the summary. The default is "time zone not stated", so an
   unstated zone is visible rather than silent (donttrade notes that hours without a time zone are ambiguous).
3. A cell with no trades is blank, not zero (donttrade: "Blank: no trades."). A filled cell shows the sign of its net
   P&L and its trade count, so the sign is written as text as well as color (WCAG 1.4.1).
4. Color carries sign (success or danger hue) and strength (the share of the largest absolute net in the grid, from
   20% to 100% mix with the surface token).
5. A cell with fewer trades than `lowSampleBelow` (default 5) is marked with `*`. The 5 is a design value chosen in
   this record; donttrade uses "fewer than 30 trades". The caption states the threshold.
6. The grid is a real HTML table (role table, row and column headers, caption), so it is readable without the color
   (MDN table; APG table pattern).

## Keyboard, responsive, theme and browser

- APG keyboard contract: not applicable. The component displays data and has no focusable control. The table
  alternative is ordinary content in reading order, named by its caption (APG table pattern).
- Responsive: the root is an inline-size container named for the component, with an `md` (640px) container rule. The
  SVG scales to the container width through its viewBox; the table scrolls only where stated.
- Dark theme (`[data-theme="dark"]`, tokens.css): surfaces and text flip through `--ds-surface`, `--ds-text`,
  `--ds-text-muted` and `--ds-border`; the hue tokens `--ds-color-brand-500`, `--ds-color-brand-600`,
  `--ds-color-success-500` and `--ds-color-danger-500` stay constant (COLOR_GUIDELINES rule). Contrast ratios per
  token pair are not measured in this pass (open under the research plan, section 3).
- Browser notes: the chart is inline SVG and the table is HTML, both supported in Chrome, Safari and Firefox. The
  container size query is used as in MDN; engine support was not fetched in this pass. The tests run in jsdom only, so
  the cross-engine check (plan decision D6) is open for this component.

## Gaps (named, not closed)

- The minimum-sample threshold is a design value (5 by default), not a sourced finding; the caller can change it.
- Fewer than three design systems cover heatmaps; the comparators are trading products (carried) and the deviation is
  stated above.
- The day names are English only; localization is not built.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 24 of 24 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 8 source-attributed, 7 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
