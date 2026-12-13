# Research: bullet-graphs (a measure against its range, one marker per measure)

Bead: scaffold-rx1.4.15.6 (catalog component Bullet graphs). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Bullet graph (https://en.wikipedia.org/wiki/Bullet_graph): "A bullet graph is a variation of a bar graph
  developed by Stephen Few"
- Wikipedia, Bullet graph (https://en.wikipedia.org/wiki/Bullet_graph): "displays it in the context of qualitative
  ranges of performance, such as poor, satisfactory, and good"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Wikipedia, Bullet graph (https://en.wikipedia.org/wiki/Bullet_graph): read for the measure-in-context definition.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A bullet graph shows a measure in the context of qualitative ranges (Wikipedia). The preset takes one value per
   measure and draws a marker at each value's position.
2. The description gives the range from the lowest to the highest finite measure and the largest measure with its
   label, so the scale is stated in words as well as drawn.
3. Non-finite values are dropped from the summary; no finite value gives "Bullet graph with no data."

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "bullet-graphs".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Qualitative ranges and target markers are not inputs; the preset draws only the measure markers.
- The range in the description is the data range, not a performance scale.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
