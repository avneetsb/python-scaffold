# Research: indicator overlays (SMA, EMA, Bollinger bands, VWAP drawn over the bars)

Bead: scaffold-rx1.5.6.5 (catalog component Indicator overlays (SMA, EMA, Bollinger, VWAP)). Retrieved 2026-12-12: each
page below was fetched in full with curl and its text extracted; every quote is checked verbatim against that extracted
text. The formulas are implemented in src/finance/indicators.ts and checked by hand-worked fixtures in its test.

## Sources and quotes

- Wikipedia, Volume-weighted average price (https://en.wikipedia.org/wiki/Volume-weighted_average_price): VWAP "is the ratio
  of the value of a security or financial asset traded to the total volume of transactions during a trading session";
  "VWAP is calculated using the following formula" (the sum of price times quantity over the sum of quantity).
- Wikipedia, Moving average (https://en.wikipedia.org/wiki/Moving_average): a simple moving average (SMA) is "the unweighted
  mean of the previous k data-points"; an exponential moving average (EMA) is "also known as an exponentially weighted
  moving average".
- Wikipedia, Exponential smoothing (https://en.wikipedia.org/wiki/Exponential_smoothing): "where α is the smoothing
  factor, and 0 < α < 1".
- Wikipedia, Bollinger Bands (https://en.wikipedia.org/wiki/Bollinger_Bands): "Using the default parameters of a 20-period
  look back and plus/minus two standard deviations".
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information".

## Findings and decision

1. SMA is the unweighted mean of the last period closes. EMA is seeded with the simple mean of the first period values and
   then smoothed with the factor 2 / (period + 1). The seed and the 2 / (period + 1) factor are the convention of this
   library; the sources above give the smoothing form and the seed rule for Wilder's averages, not this factor, so the
   factor is a stated project choice.
2. Bollinger bands are the SMA plus and minus k population standard deviations of the same window (k = 2 by default,
   20 bars by default, from Wikipedia's default parameters). The population form divides by the period.
3. VWAP is the running sum of price times volume over the running sum of volume, from the start of the series (Wikipedia).
   The price is the typical price (high + low + close) / 3, a display value; the sum is not a money total.
4. Indicator values are display values (plain numbers), not bigint money totals: an average is not an amount owed (the
   rule in finance/metrics). Each shown value is rounded to the currency's minor unit for the description, so 100.40 is
   the minor-unit value 10040.
5. Each overlay has its own line style: SMA solid, EMA dashed, Bollinger bands dotted-dashed, VWAP dotted. The overlays are
   distinct by shape as well as color (Use of Color).
6. An overlay before its first full window is not drawn, and the description says "not yet available" for it.

## States

Empty input gives the frame's "No data to chart."; all rejected gives an alert. Overlays with no value yet are named as
not available rather than omitted, so the reader knows why the line is missing.

## Keyboard and ARIA

No control. The region is named by the title; the plot is a role img with the description listing each overlay's latest
value; the candle glyphs carry their own titles.

## Responsive behavior

Inline-size container named "indicator-overlays". The SVG scales with the container; the md breakpoint is 640px.

## Dark-theme token mapping

SMA uses --ds-color-brand-600, EMA --ds-color-info-600, the bands --ds-color-warning-600 and VWAP --ds-text. Gridlines and
labels use the ChartFrame tokens. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Periods are props with defaults of 20, 12 and 20. No parameter editor is built.
- The EMA seed and factor are the project convention (finding 1), not a quoted standard.
- Overlays are recomputed on every render; incremental update of the last value is not built.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
