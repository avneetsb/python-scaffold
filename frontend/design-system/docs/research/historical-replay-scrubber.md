# Research: historical replay scrubber (step through a finished run, point-in-time figures, keyboard slider)

Bead: scaffold-rx1.5.7.5 (catalog component Historical replay scrubber). This record carries the sources of
docs/research/finance/fin-backtest.md (bead rs-fin-backtest), docs/research/finance/fin-backtest-presentation.md (bead
scaffold-rx1.1.21) and the keyboard sources of docs/research/crosshair-ohlc-readout.md. No new web retrieval was made for
this leaf. The replay presentation has no product source in these records; see the gap below.

## Sources and quotes

- Foxholm Financial, https://foxholm.com/q/concepts/backtesting-pitfalls/: "A well-constructed backtest simulates what a
  trader would have experienced in real time, using only information that was available at each decision point."
- W3C ARIA Authoring Practices, Slider pattern, https://www.w3.org/WAI/ARIA/apg/patterns/slider/: "Right Arrow : Increase
  the value of the slider by one step." and "Home : Set the slider to the first allowed value in its range."; the pattern
  uses "aria-valuetext to communicate unit of measure" (quoted in docs/research/crosshair-ohlc-readout.md).
- W3C WCAG 2.2, Target Size (Enhanced), https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html: "Target Size
  (Enhanced) uses the larger 44 by 44 CSS pixel measure as its threshold size."

## Findings and decision

1. Stepped and point-in-time (Foxholm): the replay shows the state at one equity point, and it shows only what was known
   by that time. A trade is realized once it has closed by the point; before that it is open, and its result is not shown.
   The realized figure is the sum of the closed trades only.
2. Figures at the point: the day, the equity, its fall below the running peak, the benchmark on the same time base (when
   aligned), the closed trades with their realized P&L, and the open trades. All are exact minor units.
3. Slider over the points (APG slider): Right and Up step forward, Left and Down back, Home to the first point and End to
   the last. The value text gives the day, the figures and the open and closed counts in words, so a screen reader hears
   what a sighted user sees.
4. The default position is the first point, so a replay starts at the beginning of the run.
5. The slider is at least 44 pixels high (Target Size Enhanced) with a visible two-pixel focus outline.

## States

No run: "No backtest run to replay." A run that fails the schema shows its problems and no slider. Loading and error are
announced in their own live regions.

## Keyboard and ARIA

Role slider on a focusable element, with aria-valuemin 0, aria-valuemax the last index, aria-valuenow the index and
aria-valuetext the readout. The handled keys call preventDefault so the page does not scroll.

## Responsive behavior

The root is an inline-size container named "historical-replay-scrubber". The figures wrap in a row; from the md breakpoint
(640px) the gap grows from space-2 to space-3 and space-4 to space-6.

## Dark-theme token mapping

Labels use --ds-text-muted, values --ds-text with weight semibold, and the focus outline uses --ds-color-brand-600, which
is visible in both themes. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Replay has no product source in this record. fin-backtest-presentation.md names it as a gap: "Replay (stepping through a
  run bar by bar) has no source in this record. It needs its own search before the replay presentation is specified."
  This component is built on the point-in-time rule and the APG slider, and its visual layout is not benchmarked against
  any replay product. That gap stays open.
- Playback (automatic stepping over time) is not built; the scrubber moves only on user input.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
