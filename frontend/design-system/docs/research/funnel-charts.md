# Research: funnel-charts (ordered stages with conversion rates)

Bead: scaffold-rx1.4.15.5 (catalog component Funnel charts). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Funnel chart (https://en.wikipedia.org/wiki/Funnel_chart): "A funnel chart displays values as
  progressively decreasing proportions"
- Wikipedia, Funnel chart (https://en.wikipedia.org/wiki/Funnel_chart): "often used to represent stages in a sales
  process"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Wikipedia, Funnel chart (https://en.wikipedia.org/wiki/Funnel_chart): read for the stage-proportion definition.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A funnel displays progressively decreasing proportions, often across stages of a process (Wikipedia). The preset
   takes stage values in order and draws one stage per value.
2. Each stage's rate is given twice in the description: share of the first stage and share of the stage before it.
   Both are needed to read where the drop-off happens.
3. Stage names fall back to "Stage n"; empty input is reported as "Funnel with no stages."

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "funnel-charts".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Rates are computed by the funnelRates kernel contract; a zero first stage gives zero rates, which the description
  states as 0%.
- The funnel is drawn from the same values as the description; no separate conversion table is shown.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
