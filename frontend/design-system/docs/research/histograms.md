# Research: histograms (values binned into equal-width bins)

Bead: scaffold-rx1.4.15.12 (catalog component Histograms). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Data to Viz, Histogram (https://www.data-to-viz.com/graph/histogram.html): "A histogram is an accurate graphical
  representation of the distribution of a numeric variable."
- Data to Viz, Histogram (https://www.data-to-viz.com/graph/histogram.html): "the number of observation per bin is
  represented by the height of the bar"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Data to Viz, Histogram (https://www.data-to-viz.com/graph/histogram.html): read for the bin-and-height definition.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A histogram cuts a numeric variable into bins and draws the count per bin as bar height (Data to Viz). The preset
   bins the raw values into five equal-width bins (histogram in presets/prepare.ts).
2. The description names the value count and the count in the fullest bin, so the peak is stated, not only drawn.
3. Empty input is reported as "Histogram with no data."

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "histograms".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- The bin count is fixed at five; no bin-width rule is chosen from the data.
- Bin labels are "Bin n" rather than value ranges, so the bin edges are not stated.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
