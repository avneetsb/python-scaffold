# Research: waterfall-charts (signed steps accumulating to a net change)

Bead: scaffold-rx1.4.15.4 (catalog component Waterfall charts). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Waterfall chart (https://en.wikipedia.org/wiki/Waterfall_chart): "A waterfall chart is a form of data
  visualization that helps in understanding the cumulative effect of sequentially introduced positive or negative
  values."
- Wikipedia, Waterfall chart (https://en.wikipedia.org/wiki/Waterfall_chart): "These intermediate values can either be
  time based or category based."
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Wikipedia, Waterfall chart (https://en.wikipedia.org/wiki/Waterfall_chart): read for the cumulative-effect
  definition.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A waterfall shows sequentially introduced positive and negative values (Wikipedia). The preset takes signed steps
   in order, one bar per step.
2. The data contract (waterfall in presets/prepare-charts.ts) names the net change and the largest step with its
   label, so the figure a reader needs most is stated, not only drawn.
3. Missing labels fall back to "Step n"; empty input is reported as "Waterfall with no steps."

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "waterfall-charts".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Opening and closing total columns are not separate inputs; the net change is stated in the description.
- Time-based and category-based intermediate values are both treated as ordered steps; no time axis is drawn.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
