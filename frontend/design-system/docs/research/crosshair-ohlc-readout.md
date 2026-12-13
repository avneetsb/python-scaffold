# Research: crosshair OHLC readout (keyboard slider over bars, exact change, figures in words)

Bead: scaffold-rx1.5.6.4 (catalog component Crosshair OHLC readout). Retrieved 2026-12-13: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text. The crosshair rule
(keyboard pan and zoom with a visible focus indicator) is the project record docs/research/finance/fin-charting.md.

## Sources and quotes

- W3C ARIA Authoring Practices, Slider pattern (https://www.w3.org/WAI/ARIA/apg/patterns/slider/): "Right Arrow : Increase
  the value of the slider by one step." and "Home : Set the slider to the first allowed value in its range."; the same
  pattern uses "aria-valuetext to communicate unit of measure", which here names the bar.
- W3C WCAG 2.2, Keyboard (https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html): content "can be operated through a
  keyboard or keyboard interface".
- W3C WCAG 2.2, Focus Visible (https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html): "keyboard focus indicator is
  visible".
- W3C WCAG 2.2, Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): "Target Size
  (Enhanced) uses the larger 44 by 44 CSS pixel measure as its threshold size."
- Project record fin-charting (docs/research/finance/fin-charting.md): keyboard pan and zoom are required, with a visible
  focus indicator.

## Findings and decision

1. The readout is a slider over the bars, because choosing one bar of an ordered list is the slider pattern. Right and Up
   move to the next bar, Left and Down to the previous, Home to the first and End to the last (APG). The value is clamped
   at both ends, so a key press at the end does nothing.
2. The value text is the whole reading in words: the bar's label, open, high, low, close, change and volume, in exact
   decimal currency. The screen reader announces this as the slider's value (aria-valuetext).
3. Change is exact. It is the close minus the previous close in minor units, and its percent is the change in basis points
   of the previous close, rounded half away from zero, then shown as a percent. The first bar has no previous close and
   shows n/a. The sign is written as + or -, so the direction is not color alone.
4. The visible figures use the currency formatter; the value text uses exact decimal strings. Both come from exact minor
   units, so they cannot disagree.
5. The slider is at least 44 pixels high (Target Size Enhanced) and has a visible two-pixel focus outline (Focus Visible).

## States

Empty input shows "No bar under the crosshair." and no slider. The default bar is the last one, so a new feed shows the
latest bar first.

## Keyboard and ARIA

Role slider on a focusable element, with aria-valuemin 0, aria-valuemax the last index, aria-valuenow the index and
aria-valuetext the reading. Keys: Arrow Right and Up forward, Arrow Left and Down back, Home and End to the ends. The
handled keys call preventDefault so the page does not scroll.

## Responsive behavior

The root is an inline-size container named "crosshair-ohlc-readout". The figures wrap in a row; from the md breakpoint
(640px) the gap grows from space-2 to space-3. The slider keeps a 44 pixel minimum height.

## Dark-theme token mapping

Labels use --ds-text-muted and values --ds-text. The focus outline uses --ds-color-brand-600, which is visible in both
themes. Light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- The readout is not yet tied to a chart's pointer. A pointer crosshair on the plot would call onIndexChange; that wiring
  is not built.
- The change is shown from the previous bar of the supplied list; a session-open reference is not modelled.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
