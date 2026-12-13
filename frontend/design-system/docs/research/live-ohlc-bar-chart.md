# Research: live OHLC bar chart (one bar per period, open and close ticks, rejected bars counted)

Bead: scaffold-rx1.5.6.2 (catalog component Live OHLC bar chart). Retrieved 2026-12-13: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text. The live-charting
rules are the project record docs/research/finance/fin-charting.md.

## Sources and quotes

- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information".
- W3C WCAG 2.2, Non-text Content (https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html): "All non-text content
  that is presented to the user has a text alternative that serves the equivalent purpose".
- Project record fin-charting (docs/research/finance/fin-charting.md): "Colour never carries sign alone; the sign is also
  in text or shape".

## Findings and decision

1. An OHLC bar is one period drawn as a vertical stroke from high to low, with an open tick to the left and a close tick
   to the right. It is the same data as a candle; the glyph differs, so a user who reads ticks rather than bodies gets the
   same figures.
2. The sign of a bar is in its title (direction in words) and its description, not in color alone. The glyph has no fill,
   so the color of the stroke is not the only cue (Use of Color; fin-charting).
3. The image description is the same exact description as the candlestick chart: count, rejected count, net move, highest
   high and lowest low with labels. Each bar's group has a title with its four exact prices and direction.
4. Rejection rules are the candlestick chart's: whole-number prices and volume, non-negative volume, high and low bounding
   open and close. Rejected bars are counted and not drawn. All rejected gives an alert.

## States

Loading and error are ChartFrame states. Empty input gives "No data to chart."

## Keyboard and ARIA

No control, so no keyboard behaviour. The region is named; the plot is a role img with the description; bars carry titles.

## Responsive behavior

Inline-size container named "live-ohlc-bar-chart"; the SVG scales with its container; md breakpoint at 640px.

## Dark-theme token mapping

Stroke colors use --ds-color-success-600 and --ds-color-danger-600; the neutral case uses --ds-text-muted. Labels and grid
use the ChartFrame tokens. Light and dark stories set data-theme.

## Browser notes

- SVG, as for the candlestick chart (the canvas kernel draws polylines only).
- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Thin strokes at small widths are not tuned; the glyph width is 0.6 of a slot and is not adapted below 640px.
- Live updates and navigation are not wired, as for the candlestick chart.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
