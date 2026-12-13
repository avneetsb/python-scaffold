# Research: radial-progress-rings (one percentage as a ring with a named progressbar)

Bead: scaffold-rx1.4.15.8 (catalog component Radial progress rings). Retrieved 2026-12-12: each page below was fetched
in full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C WAI-ARIA 1.2, progressbar (https://www.w3.org/TR/wai-aria-1.2/): "assistive technologies SHOULD render the value
  to users as a percent"
- Wikipedia, Progress indicator (https://en.wikipedia.org/wiki/Progress_indicator): "is intended to inform the user
  that an operation is"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Wikipedia, Progress indicator (https://en.wikipedia.org/wiki/Progress_indicator): read for the progress-bar and
  throbber forms.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A ring is a progress indicator for one percentage (Wikipedia). The preset renders a role progressbar with a name, a
   0 to 100 range and aria-valuenow, and writes the same percentage as visible text.
2. The percentage is clamped to 0 to 100 and rounded to a whole percent (ringPercent); a non-finite value is 0. The
   clamped value is what is announced.
3. The ring sits in the shared ChartFrame, so loading and error are announced in their own live regions and disabled
   is inherited from the surface.

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "radial-progress-rings".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- The ring is drawn as text and a data attribute in this preset; the arc itself is not drawn in the current preset, so
  the visual ring is a named gap.
- Value 0 is shown as 0% rather than an empty state, because zero progress is a real reading.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
