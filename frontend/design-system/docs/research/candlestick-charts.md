# Research: candlestick charts (open, high, low, close per period)

Bead: scaffold-rx1.4.14.15 (catalog component Candlestick charts). Retrieved 2026-12-12: each page below was fetched
in full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Candlestick chart (https://en.wikipedia.org/wiki/Candlestick_chart): "Candlestick charts are most often
  used in technical analysis of equity and currency price patterns."
- Wikipedia, Candlestick chart (https://en.wikipedia.org/wiki/Candlestick_chart): "open and close in the thick body,
  and high and low in the"
- WCAG 1.4.1 Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual
  element."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "the most
  important option we will always recommend to provide, is a text description of your chart."

## Systems surveyed (learned, not used)

- Carbon Design System, chart types (https://carbondesignsystem.com/data-visualization/chart-types/)
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module)
- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/)
- data-to-viz (https://www.data-to-viz.com/)
- Apache ECharts, option reference (https://echarts.apache.org/en/option.html#series-heatmap)
  Carbon (chart types and colour palettes) and Highcharts (accessibility) were read for how a chart is labelled,
  described and given a data alternative; GOV.UK was read for the table alternative; data-to-viz and ECharts were read
  for which chart type fits which data.
  No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. Candlestick charts show four values per period: open and close in the thick body, high and low in the wick
   (Wikipedia). The preset validates each row before drawing: high must be at least open and close, low at most open
   and close, and all four must be finite.
2. Invalid rows are rejected and counted. When every row is rejected, the frame's alert says how many were rejected
   and what the rule is (the invalid state). When some rows are valid, the description reports the accepted and
   rejected counts.
3. Candle direction is drawn by colour only (success for up, danger for down). WCAG 1.4.1 requires another cue; the
   tooltip gives open, close, high and low, but the drawing itself does not (named gap).

## States

Default draws the chart. Empty says "No data to chart." (or the component's own empty message) and draws no SVG.
Loading is a status region reading "Loading <label>…". Error is an alert region with the message given. Disabled is
inherited from the shared surface: aria-disabled and the disabled class, with the drawing unchanged. Invalid is stated
only where the data contract rejects input, as in the record's findings; otherwise it does not apply to a read-only
chart.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The kernel chart is capped at 100% width with height auto,
so it scales to its container, not the viewport. The candlestick svg scales with the container, and the md padding
applies around it.

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text from the shared surface. Those tokens flip under [data-theme="dark"]. Series and state colours
come from the fixed chart palette and the semantic scale, which stay constant across themes (COLOR_GUIDELINES, plan
D4). Light and dark stories wrap the component in data-theme. Contrast per token pair in dark theme is not measured in
this record.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): Chrome "✅ 106 - 158 : Supported"; Safari
  "✅ 16.0 - 27.1 : Supported"; Firefox "✅ 110 - 161 : Supported".
  Below those versions the frame's container query does not apply and the base 8px padding stays, so nothing is hidden.
  Firefox below 110 is listed as not supported by caniuse for container queries. Chrome, Safari and Firefox were not run
  in a browser in this session; cross-engine behaviour belongs to the browser matrix pass (plan D6).

## Gaps (named, not closed)

- Up and down candles are distinguished by colour alone in the drawing (WCAG 1.4.1); the tooltip carries the values.
- Time labels are the labels passed in; the preset does not format dates.
  Invalid-state wording follows the row rule in the findings: a row is invalid when high is below open or close, or low
  is above open or close.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 3 (plan/evidence-2026-12-13-h3-batch3*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
