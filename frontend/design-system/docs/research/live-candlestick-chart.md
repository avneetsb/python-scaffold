# Research: live candlestick chart (one candle per bar, rejected bars counted, exact description)

Bead: scaffold-rx1.5.6.1 (catalog component Live candlestick chart). Retrieved 2026-12-13: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text. The live-charting
behaviour rules (update in place, subscription keys, navigation, table alternative) are the project record
docs/research/finance/fin-charting.md (rs-fin-charting), which this preset follows.

## Sources and quotes

- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information".
- W3C WCAG 2.2, Non-text Content (https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html): "All non-text content
  that is presented to the user has a text alternative that serves the equivalent purpose".
- W3C WCAG 2.2, Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): status messages can be
  "presented to the user by assistive technologies without receiving focus".
- Project record fin-charting (docs/research/finance/fin-charting.md): "Colour never carries sign alone; the sign is also
  in text or shape" (the project decision, restating the WCAG rule for the sign of a bar).

## Findings and decision

1. A candle is one bar of open, high, low and close. The body runs from open to close; the wick runs from low to high.
   A rise (close above open) is a hollow body and a fall (close below open) is a solid body. The sign is therefore in
   shape as well as color (Use of Color; fin-charting finding 3).
2. Each bar's SVG group has a title with the direction in words and its four exact prices. The title is the glyph's
   text alternative (Non-text Content), so a screen reader hears "09:31, down: open 100.50, high 101.20, low 100.00, close
   100.10" for that bar.
3. The region is named by the title. The SVG image's aria-label is the whole description: the count of valid bars, the
   count of rejected bars, the net move from the first open to the last close, and the highest high and lowest low, each
   with its bar's label. All figures are exact integer minor units, formatted as decimal strings with no locale.
4. A bar is rejected, and counted, when a price or the volume is not a whole number, when the volume is negative, or
   when the high is below the open or close, or the low above either. A rejected bar is not drawn. When every bar is
   rejected the frame shows an alert with the count, not an empty plot.
5. Empty input shows the frame's "No data to chart." state and draws no SVG.

## States

Loading and error replace the plot with a status and an alert (ChartFrame). Empty and all-rejected are distinct: empty
says there is no data, all-rejected says why the bars were refused.

## Keyboard and ARIA

The chart has no control, so it has no keyboard behaviour of its own. The region is named; the plot is a role img with
the description; each bar group is a title plus shapes. No focus is taken.

## Responsive behavior

The root is an inline-size container named "live-candlestick-chart" (ChartFrame). The SVG scales to the container width
with its 640 by 240 viewBox. From the md breakpoint (640px) the frame's body padding grows from 8px to 16px.

## Dark-theme token mapping

Rising glyphs use --ds-color-success-600 and falling glyphs --ds-color-danger-600; gridlines use --ds-border and labels
--ds-text-muted (ChartFrame). Both are semantic tokens, so both themes flip. Light and dark stories set data-theme.

## Browser notes

- The plot is SVG, not canvas. The canvas series body in the chart kernel draws polylines only, so it cannot draw candles;
  the SVG path is the choice here. Frame-rate gates (16.7 ms) belong to the perf harness and are not measured here.
- Chrome, Safari and Firefox were not run in a browser in this session; the cross-engine pass is the browser matrix.

## Gaps (named, not closed)

- Live updates: the preset draws the bars it is given. Coalescing a feed into one render per frame (FrameCoalescer) is not
  wired to the bars prop.
- No pan or zoom and no data-table alternative. The description and the per-bar titles are the text alternative.
- Per-bar titles carry exact prices but the preset does not sort or filter them.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
