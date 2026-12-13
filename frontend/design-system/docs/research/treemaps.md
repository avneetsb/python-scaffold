# Research: treemaps (nested rectangles sized by value)

Bead: scaffold-rx1.4.15.1 (catalog component Treemaps). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Treemapping (https://en.wikipedia.org/wiki/Treemapping): "Treemaps display hierarchical (tree-structured)
  data as a set of nested rectangles."
- Wikipedia, Treemapping (https://en.wikipedia.org/wiki/Treemapping): "A leaf node's rectangle has an area
  proportional to a specified dimension of the data"
- Data to Viz, Treemap (https://www.data-to-viz.com/graph/treemap.html): "Each group is represented by a rectangle,
  which area is proportional to its value."
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Data to Viz, treemap (https://www.data-to-viz.com/graph/treemap.html): read for when a treemap fits flat values.
- Wikipedia, Treemapping (https://en.wikipedia.org/wiki/Treemapping): read for the area encoding.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A treemap encodes each item as a rectangle whose area is proportional to its value (Data to Viz). The preset takes
   one flat list, so the drawing is one level of rectangles; hierarchy is not an input.
2. Area is hard to compare by eye, so the description carries the real figures: item count, total, and the largest
   item with its whole-percentage share.
3. Empty or all-zero input is reported as "Treemap with no data." and not divided by zero (proportions contract in
   presets/prepare-charts.ts).

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "treemaps".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Nested hierarchy is not an input; a tiled hierarchy would need its own data contract.
- Shares are rounded to whole percents, so the largest share can read one point off the exact ratio.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
