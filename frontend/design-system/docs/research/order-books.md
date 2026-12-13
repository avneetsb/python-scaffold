# Research: order books (bids and asks with cumulative depth at each price)

Bead: scaffold-rx1.4.14.1 (catalog component Order books). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Order book (trading) (https://en.wikipedia.org/wiki/Order_book_(trading)): "In securities trading, an
  order book contains the list of buy orders and the list of sell orders."
- Wikipedia, Order book (trading) (https://en.wikipedia.org/wiki/Order_book_(trading)): "The x-axis is the unit price,
  the y-axis is cumulative order depth."
- WCAG 1.4.1 Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual
  element."
- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/): "Use the table component to
  make information easier to compare and scan for users."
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

1. An order book is a list, not a picture: the bids and asks are two labelled lists, each level shows its price, its
   size and the cumulative size from the best price outward (cumulativeDepth), so the size available to a trade is
   read directly. The Wikipedia definition fixes the two sides (buy and sell orders); the depth reading follows from
   the cumulative total per level.
2. Lists are used instead of the Chart kernel because a price ladder is read level by level and the exact prices must
   stay legible. The depth picture is a separate component (depth-charts).
3. The book is a region named by its label. Each side is a list with its own name (Bids, Asks), so a screen reader
   hears the side and the level count.
4. From md the two sides sit side by side in a two-column grid; below md they stack. The grid is scoped to the
   container, not the viewport.
5. An empty book (no bids and no asks) says "No orders in the book." One empty side still shows the other.

## States

Default draws the chart. Empty says "No data to chart." (or the component's own empty message) and draws no SVG.
Loading is a status region reading "Loading <label>…". Error is an alert region with the message given. Disabled is
inherited from the shared surface: aria-disabled and the disabled class, with the drawing unchanged. Invalid is stated
only where the data contract rejects input, as in the record's findings; otherwise it does not apply to a read-only
chart.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The kernel chart is capped at 100% width with height auto,
so it scales to its container, not the viewport. From md the two sides are a two-column grid (data-order-books); below
md they stack as single columns in the same order. Levels keep their text, so nothing is hidden at narrow widths.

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

- Levels are not live. The streaming kernel (flash on change, one-frame coalescing) is not wired to this preset; live
  feeds belong to the trading modules.
- Prices and sizes are shown as plain numbers. Money totals are not computed here; D8 (Intl and integer minor units)
  applies when a money column is added.
- No keyboard navigation between levels: the list is read-only, so the APG listbox or grid contract does not apply
  yet.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
