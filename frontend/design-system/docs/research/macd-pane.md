# Research: MACD pane (MACD line, signal line and histogram in currency)

Bead: scaffold-rx1.5.6.8 (catalog component MACD pane). Retrieved 2026-12-13: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text. The formula is implemented in
src/finance/indicators.ts and checked by a hand-worked fixture.

## Sources and quotes

- Wikipedia, MACD (https://en.wikipedia.org/wiki/MACD): "The blue line is the MACD series proper, the difference between the
  12-day and 26-day EMAs of the price."; "The red line is the average or signal series, a 9-day EMA of the MACD series.";
  "The difference between the MACD and its Signal line is often plotted as a bar chart and called a histogram" (Wikipedia's own term).
- Wikipedia, Moving average (https://en.wikipedia.org/wiki/Moving_average): an exponential moving average (EMA) is "also known
  as an exponentially weighted moving average".
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information".

## Findings and decision

1. The MACD line is the 12-period EMA minus the 26-period EMA of the closes, and the signal line is a 9-period EMA of the MACD
   line (Wikipedia). The signal starts once nine MACD values exist, so the first signal is at index 33 with the defaults.
2. The histogram is the MACD minus the signal, drawn as columns about zero. A column above zero is a rise, below zero a
   fall. The column shape (hollow for rise, solid for fall) and the description carry the sign, so it is not color alone.
3. The description gives the latest MACD, signal and histogram in the currency, rounded to the minor unit, and says whether
   the MACD is above, below or level with the signal line, in words.
4. The EMA seed and factor are the convention of finance/indicators (see indicator-overlays.md finding 1).
5. The axis runs from the smallest to the largest of the drawn values, always including zero so the histogram has a
   baseline.

## States

Empty input, and input with fewer than slow + signal - 1 valid bars (34 by default), gives "MACD(12, 26, 9) needs 34 valid
bars." Loading and error are ChartFrame states.

## Keyboard and ARIA

No control. Region named by the title; the plot is a role img with the description.

## Responsive behavior

Inline-size container named "macd-pane"; the SVG scales with the container; md breakpoint at 640px.

## Dark-theme token mapping

The MACD line uses --ds-color-brand-600 and the signal --ds-color-warning-600 with a dashed stroke. Histogram columns use
the success and danger tokens. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- MACD values are in minor units, so a short-period EMA of a small price can display as 0.00. No display precision is
  offered beyond the minor unit.
- The histogram is not colored by its change from the prior bar, only by its sign.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
