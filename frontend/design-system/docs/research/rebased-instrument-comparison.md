# Research: rebased instrument comparison (several instruments on one date grid, base 100)

Bead: scaffold-rx1.5.8.1 (Build Rebased instrument comparison, family 5-8). Sources were retrieved on 2026-12-12 in
the
point-in-time research bead scaffold-rx1.1.22 and are recorded in docs/research/finance/fin-compare.md. The quotes
below
are copied from that record and were not re-fetched in this leaf.

## Sources and quotes

- ApexStock comparison, https://apexcharts.com/apexstock/docs/comparison/: "Every instrument, the primary included, is
  put
  onto one shared x grid before anything is normalized." Without alignment "a newer listing, a different holiday
  calendar,
  or one missing day skews the comparison".
- Linn Software normalized price, https://www.linnsoft.com/techind/normalized-price: "using 100 as the base value for
  a user
  specified base date/time", with each later bar expressed as "the percent of the base price".
- OpenAlgo symbol comparison, https://marketcalls.github.io/openalgo-charts/docs/symbol-comparison/: each comparison
  "has
  an independent scale", and the pane rebases to percentage while a comparison is on it.
- W3C WCAG 2.2, Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not used as the
  only
  visual means of conveying information".

## Findings and decision

1. All series are read onto one shared label grid before anything is rebased (ApexStock). A series with no value at a
   label is a gap, not a zero, so a missing day cannot skew the comparison.
2. The base bar is a chosen index, default the first bar, and its value is set to 100. Every other value is the same
   base-relative percent (Linn). A series with no value, or a zero value, on the base bar has no rebased line.
3. The plot is one shared percent scale that always includes the 100 base line, so each rebased line reads against the
   same baseline. OpenAlgo notes that each comparison has an independent scale, which is why the rebased plot has its
   own
   axis and is not drawn on the price axis.
4. Each series keeps a name, a dash pattern and its ending value in the legend. The line style and the names carry the
   identity, so the comparison is not color alone (WCAG Use of Color).
5. The description states the base label, the bar count and each series' ending value to two places.

## States

No series, or no value on the base bar, shows the ChartFrame empty state. Loading and error are ChartFrame states.

## Keyboard and ARIA

No control. The region is named by the title. The plot is a role img whose description gives the base, the bar count
and
each series' ending value. The legend is a list of text items.

## Responsive behavior

Inline-size container named "rebased-instrument-comparison"; the SVG scales with the container; the md breakpoint is
640 px. The container rule comes from the shared ChartFrame.

## Dark-theme token mapping

Series use --ds-color-chart-1 to --ds-color-chart-4; the base line and labels use --ds-text-muted and --ds-border
through
the ChartFrame. The light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Rebasing is to a chosen bar only. A rolling base, or a base at the first common bar, is not offered.
- Four series styles are built. A fifth series reuses the first style, so the comparison is best kept to four.
- The rebase arithmetic is local to the preset (rebase, endValue), not in src/finance/. The fixtures are in the test.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
