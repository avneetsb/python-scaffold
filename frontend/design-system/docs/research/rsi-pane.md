# Research: RSI pane (relative strength index on a fixed 0 to 100 scale, Wilder smoothing)

Bead: scaffold-rx1.5.6.7 (catalog component RSI pane). Retrieved 2026-12-13: each page below was fetched in full with curl
and its text extracted; every quote is checked verbatim against that extracted text. The formula is implemented in
src/finance/indicators.ts and checked by a hand-worked fixture.

## Sources and quotes

- Wikipedia, Relative strength index (https://en.wikipedia.org/wiki/Relative_strength_index): RSI "is a technical indicator
  used in the analysis of financial markets"; the chart's "high and low levels marked at 70 and 30".
- Wikipedia, Relative strength index, the smoothing: "Wilder originally formulated the calculation of the moving average
  as: newval = (prevval * (n - 1) + newdata) / n"; "The smoothed moving averages should be appropriately initialized with a
  simple moving average using the first n values in the price series".
- Wikipedia, Relative strength index, the edge cases: "If the average of U values equals the average of D values, the RS is
  1 and RSI is 50"; "If the average of U values is zero, both RS and RSI are also zero".
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information".

## Findings and decision

1. RSI is Wilder's: the first average gain and loss are simple means of the first period changes, and each later average is
   (previous * (period - 1) + current) / period. The first value is at index period (Wikipedia, initialisation).
2. The index is 100 - 100 / (1 + RS), with RS the average gain over the average loss. With no loss it is 100. With no
   movement at all it is 50, the value at equal average gain and loss (Wikipedia, RS equals 1 gives 50). An average gain of
   zero gives 0 by the formula.
3. The scale is fixed at 0 to 100 with ticks at 0, 30, 50, 70 and 100. The 30 and 70 levels are Wilder's overbought and
   oversold marks (Wikipedia). A reading of 70 and above is overbought, 30 and below oversold, and between is neutral. The
   zone is in words in the description, so it is not color alone.
4. The latest value is given to two places, as a unitless index. The first value needs period + 1 bars, and the frame
   says so when there are too few.
5. The default period is 14, Wilder's own.

## States

Empty input, and input with fewer than period + 1 valid bars, gives "RSI(14) needs 15 valid bars." Loading and error are
ChartFrame states.

## Keyboard and ARIA

No control. Region named by the title; the plot is a role img whose description gives the period, the bar count, the
latest value, the bar it is at and the zone.

## Responsive behavior

Inline-size container named "rsi-pane"; the SVG scales with the container; md breakpoint at 640px.

## Dark-theme token mapping

The RSI line uses --ds-color-brand-600; grid and labels use the ChartFrame tokens. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Only Wilder's smoothing is built. Cutler's RSI, a variant that uses simple averages, is not offered.
- The 50 gridline is drawn as a plain gridline, not as a labeled midline.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
