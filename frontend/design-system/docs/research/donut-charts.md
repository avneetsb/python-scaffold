# Research: donut charts (slices of a whole with the total in the centre)

Bead: scaffold-rx1.4.14.12 (catalog component Donut charts). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Donut chart (https://en.wikipedia.org/wiki/Donut_chart): "with a blank center allowing for additional
  information about the data as a whole to be included"
- Wikipedia, Pie chart (https://en.wikipedia.org/wiki/Pie_chart): "is proportional to the quantity it represents"
- WCAG 1.4.1 Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual
  element."
- Carbon Design System, color palettes (https://carbondesignsystem.com/data-visualization/color-palettes/):
  "Categorical (or qualitative) palettes are best when you want to distinguish discrete categories of data that do not
  have an inherent correlation."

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

1. A donut chart is a pie variant with a blank centre allowing additional information about the whole to be included
   (Wikipedia). The preset uses the centre for the total of the slice values, so the whole is read without summing the
   slices.
2. The centre total is the kernel's rounded total; the description gives the total, the slice count and the largest
   share (shares contract).
3. Slice identity is by colour and tooltip; no legend is drawn (WCAG 1.4.1, named gap).

## States

Default draws the chart. Empty says "No data to chart." (or the component's own empty message) and draws no SVG.
Loading is a status region reading "Loading <label>…". Error is an alert region with the message given. Disabled is
inherited from the shared surface: aria-disabled and the disabled class, with the drawing unchanged. Invalid is stated
only where the data contract rejects input, as in the record's findings; otherwise it does not apply to a read-only
chart.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The kernel chart is capped at 100% width with height auto,
so it scales to its container, not the viewport. Shared frame behaviour: the donut svg scales with the container and
the md padding applies.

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

- Slices under 20 degrees are unlabelled in the drawing (kernel rule); the names are in tooltips.
- The centre total is rounded to a whole number by the kernel, so fractional totals are shown rounded.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 10 of 10 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 2 found in a cited page.
- Review: manually reviewed in batch 3 (plan/evidence-2026-12-13-h3-batch3*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
