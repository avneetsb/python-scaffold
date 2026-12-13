# Research: network-node-graphs (nodes on a circle joined by unique links)

Bead: scaffold-rx1.4.15.14 (catalog component Network node graphs). Retrieved 2026-12-12: each page below was fetched
in full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Data to Viz, Network (https://www.data-to-viz.com/graph/network.html): "Connections between nodes are represented
  through links (or edges)."
- Wikipedia, Graph (discrete mathematics) (https://en.wikipedia.org/wiki/Graph_(discrete_mathematics)): "sets of
  vertices connected by edges"
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain
  substantial information – more than can be conveyed in a short phrase or sentence."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts
  will by default make the text available to a screen reader when these options are set."
- MDN, CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Data to Viz, Network (https://www.data-to-viz.com/graph/network.html): read for the node-and-link vocabulary.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A network is nodes joined by links (Data to Viz; Wikipedia, graph). The preset takes directed edges, drops
   self-links and duplicates, and draws one line per unique link with nodes on a circle.
2. The description names the node count, the edge count and the most-connected node (ties go to the node that appears
   first), so the hub is stated in words.
3. Empty input is reported as "No data to chart."

## States

Default draws the chart. Empty says "No data to chart." and draws no SVG. Loading is a status region reading "Loading
<heading>…" (the region name, lower-cased); error is an alert region with the message given. Disabled is inherited
from the shared surface (aria-disabled and the disabled class) with the drawing unchanged. Invalid is not a separate
state here: the data contract drops input it cannot use, and the description states what was drawn.

## Responsive behaviour

The root is an inline-size container named after the component (ChartFrame, components/chart-frame.tsx). From the md
breakpoint (640px) the body padding is 16px; below it, 8px. The emitted rule is built by containerRule from
kernels/responsive.ts, so the breakpoint is the shared one. The drawing takes the width its frame gives it; the frame
sets no pixel width of its own. The container name is "network-node-graphs".

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and
text uses --ds-text. Those tokens flip under [data-theme="dark"]. Light and dark stories wrap the component in
data-theme. Series and state colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4), which does not
change between themes. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- Edge direction is not drawn as arrows; the description and the data keep it.
- Node placement is a circle, not a force layout; dense graphs overlap.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
