# Research: spread chart (ratio of two instruments with mean and standard deviation bands)

Bead: scaffold-rx1.5.8.6 (Build Spread chart, family 5-8). Sources were retrieved on 2026-12-12 in scaffold-rx1.1.22
and
are recorded in docs/research/finance/fin-compare-extra.md. The quotes below are copied from that record and were not
re-fetched in this leaf.

## Sources and quotes

- BackQuant spread, https://www.backquant.com/documentation/commands/spread: a relative-value view of "any two
  cross-asset
  markets as a ratio, difference, log ratio or z-score, with mean and standard deviation bands, and where the pair
  sits
  now against its own range."
- BackQuant pairs scanner, https://www.tradingview.com/script/KqaBeQd0-Pairs-Trading-Scanner-BackQuant/: a rolling
  correlation "checks if the pair is moving together enough to be tradable".
- QuantRocket lecture,
  https://www.quantrocket.com/codeload/quant-finance-lectures/quant_finance_lectures/Lecture42-Introduction-to-Pairs-Trading.ipynb.html:
  "The absolute spread isn't very useful in statistical terms".
- W3C WCAG 2.2, Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not used as the
  only
  visual means of conveying information".

## Findings and decision

1. The spread shown is the ratio a / b per bar. The raw price difference is not plotted alone, because it is not
   statistically meaningful (QuantRocket).
2. The plot draws the mean and the bands at plus and minus one standard deviation (BackQuant). The standard deviation
   is
   the population form over the valid ratios. A bar with b equal to zero has no ratio and is left out.
3. The description gives the latest ratio to four places, the mean, the SD, and the z-score of the latest ratio with
   an
   explicit sign, and its position: above +1 SD, below -1 SD, or within 1 SD of the mean (BackQuant's "where the pair
   sits now against its own range").
4. The bands are labelled on the plot (mean, +1 SD, -1 SD) and the description repeats them, so the position is not
   conveyed by color alone (WCAG Use of Color).
5. A hand-worked fixture (ratios 1, 2, 3; mean 2; SD sqrt(2/3); z +1.22) is in the test.

## States

Fewer than two valid ratios gives the ChartFrame empty state: the empty state says a ratio spread needs two bars with a non-zero b (design copy)
Loading
and error are ChartFrame states.

## Keyboard and ARIA

No control. The region is named by the title. The plot is a role img whose description gives the valid bar count, the
figures and the zone in words.

## Responsive behavior

Inline-size container named "spread-chart"; the SVG scales with the container; the md breakpoint is 640 px. The
container
rule comes from the shared ChartFrame.

## Dark-theme token mapping

The ratio line uses --ds-color-brand-600; the bands and labels use --ds-text-muted and --ds-border through the
ChartFrame.
The light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Only the ratio measure is built. The difference, the log ratio and the z-score of the spread itself, which the
  research
  lists, are not offered; the z-score here is of the latest ratio against its own mean and SD.
- The window is all bars given. A rolling window, and its length, is not sourced and is left to a later bead.
- The bands are fixed at one standard deviation; a second band is not drawn.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
