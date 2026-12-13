# Research: calendar heatmaps (one cell per day, shaded by activity)

Bead: scaffold-rx1.4.14.19 (catalog component Calendar heatmaps). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Heat map (https://en.wikipedia.org/wiki/Heat_map): "represents the magnitude of individual values within
  a dataset as a color"
- WCAG 1.4.1 Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual
  element."
- Carbon Design System, color palettes (https://carbondesignsystem.com/data-visualization/color-palettes/): "The
  monochromatic palettes are good for relationship charts and trend charts."
- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/): "Use the table component to
  make information easier to compare and scan for users."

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

1. A calendar heatmap is a heat map laid out by day (the heat map definition on Wikipedia applies: colour represents
   the magnitude of each value). Cells are grouped into rows of seven days so the grid reads as weeks.
2. Each day's level (0 to 4) is its count scaled to the busiest day in the input (intensityLevel), so the shading is
   relative to the data supplied, not fixed. A day with no activity is level 0 and takes the sunken surface token.
3. Level fills come from the brand ramp tokens (brand-100 to brand-700) and the surface token, so the ramp follows the
   token set. Each cell's accessible name carries its date and count, so the figures are not carried by colour alone
   (WCAG 1.4.1 is met for the accessible name; the drawing is colour-only, named gap).

## States

Default draws the chart. Empty says "No data to chart." (or the component's own empty message) and draws no SVG.
Loading is a status region reading "Loading <label>…". Error is an alert region with the message given. Disabled is
inherited from the shared surface: aria-disabled and the disabled class, with the drawing unchanged. Invalid is stated
only where the data contract rejects input, as in the record's findings; otherwise it does not apply to a read-only
chart.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The kernel chart is capped at 100% width with height auto,
so it scales to its container, not the viewport. Rows of seven cells are flex rows; the cells are fixed at 1rem. The
grid's region follows the container width. The md padding applies around the grid.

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

- The drawing is colour-only; the counts are in accessible names and not drawn (WCAG 1.4.1 for the visual reader is a
  named gap).
- The grid has no keyboard focus behaviour; cells are read-only, so the APG grid keyboard contract does not apply yet.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
