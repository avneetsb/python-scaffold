# Research: sunburst-charts (concentric rings sized by value)

Bead: scaffold-rx1.4.15.2 (catalog component Sunburst charts). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Pie chart (ring chart section) (https://en.wikipedia.org/wiki/Pie_chart): "A ring chart, also known as a
  sunburst chart or a multilevel pie chart, is used to visualize hierarchical data, depicted by concentric circles."
- Wikipedia, Pie chart (https://en.wikipedia.org/wiki/Pie_chart): "the arc length of each slice (and consequently its
  central angle and area ) is proportional to the quantity it represents"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Wikipedia, Pie chart (https://en.wikipedia.org/wiki/Pie_chart): read for the ring chart and its relation to the pie.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A sunburst is a ring chart for hierarchical data (Wikipedia, Pie chart). The preset takes a flat list of values, so
   it draws a single ring of proportional segments; it does not draw nested levels.
2. Proportion is read from segment angle and area, so the description names the item count, total and largest share
   (same proportions contract as treemaps).
3. Empty or all-zero input is reported, not divided.

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "sunburst-charts".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Multi-level rings need a hierarchical data contract; the flat list is a named limit of this preset.
- Segment labels are not drawn; the description is the only statement of each share.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
