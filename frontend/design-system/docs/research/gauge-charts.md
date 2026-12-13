# Research: gauge-charts (one reading as a percentage of a 0 to 100 range)

Bead: scaffold-rx1.4.15.7 (catalog component Gauge charts). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C WAI-ARIA 1.2, glossary: meter (https://www.w3.org/TR/wai-aria-1.2/): "represents a scalar measurement within a
  known range"
- W3C WAI-ARIA 1.2, glossary: meter (https://www.w3.org/TR/wai-aria-1.2/): "or a fractional value"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Wikipedia, Gauge (instrument) (https://en.wikipedia.org/wiki/Gauge_(instrument)): read for the instrument sense of
  gauge; its definition is dimensional, so it is not quoted.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A gauge shows one scalar measurement within a known range (WAI-ARIA glossary, meter). The preset takes the first
   value as the reading and expresses it as a percentage of 0 to 100.
2. The reading is clamped by gaugePercent in the kernel contract, so an out-of-range input cannot draw past the scale;
   the description states the percentage used.
3. A non-finite or missing first value is reported as "Gauge with no reading."

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "gauge-charts".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Only a 0 to 100 scale is drawn; other ranges need a scale input.
- No scale ticks are inputs; the description carries the exact reading.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
