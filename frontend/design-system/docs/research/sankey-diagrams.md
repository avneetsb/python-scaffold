# Research: sankey-diagrams (flow bands between stages, width by value)

Bead: scaffold-rx1.4.15.3 (catalog component Sankey diagrams). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Sankey diagram (https://en.wikipedia.org/wiki/Sankey_diagram): "in which the width of the arrows is
  proportional to the flow rate of the depicted extensive property"
- Data to Viz, Sankey diagram (https://www.data-to-viz.com/graph/sankey.html): "A Sankey Diagram is a visualisation
  technique that allows to display flows."
- Data to Viz, Sankey diagram (https://www.data-to-viz.com/graph/sankey.html): "a width proportional to the importance
  of the flow"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Data to Viz, Sankey diagram (https://www.data-to-viz.com/graph/sankey.html): read for the node-and-band wording.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A Sankey band's width is proportional to the flow it carries (Wikipedia, Sankey diagram). The preset sets each
   band's stroke width from value over total, with a 1px minimum so small flows stay visible.
2. Self-flows and flows with non-positive or non-finite values are dropped before drawing and before the summary, so
   the description counts exactly the bands drawn.
3. The description names the flow count, stage count, total and the largest flow; the same summary feeds the drawing
   and the text.

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "sankey-diagrams".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Bands are straight lines, not curved ribbons, so crossing flows overlap.
- Stage order is the order each name first appears; no layout optimisation is done.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
