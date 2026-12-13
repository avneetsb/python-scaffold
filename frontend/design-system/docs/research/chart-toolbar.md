# Research: chart toolbar (timeframes, chart type; toggle buttons with aria-pressed)

Bead: scaffold-rx1.5.6.3 (catalog component Chart toolbar (timeframes, chart type)). Retrieved 2026-12-13: each page below
was fetched in full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C ARIA Authoring Practices, Button pattern (https://www.w3.org/WAI/ARIA/apg/patterns/button/): "To tell assistive
  technologies that a button is a toggle button, specify a value for the attribute aria-pressed".
- W3C WCAG 2.2, Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): "Target Size
  (Enhanced) uses the larger 44 by 44 CSS pixel measure as its threshold size."
- W3C WCAG 2.2, Keyboard (https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html): content "can be operated through a
  keyboard or keyboard interface".
- W3C WCAG 2.2, Focus Visible (https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html): "keyboard focus indicator is
  visible".
- W3C WCAG 2.2, Name, Role, Value (https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html): "Give components
  appropriate names, roles, states, and values".

## Findings and decision

1. The timeframes are the standard set of finance/bars: 1m, 5m, 15m, 1h and 1d. The toolbar offers them in that order and
   the caller can narrow the list.
2. Chart types are candlestick, OHLC bars and line. The labels are words, not icons.
3. Each choice is a button with aria-pressed. The pressed button is announced as pressed (APG), so the selection is not
   shown by color alone; the border and weight also change.
4. The two groups are named by role group, "Timeframe" and "Chart type", so each button's name reads with its group.
5. Every button is at least 44 by 44 CSS pixels, the enhanced target size (Target Size Enhanced). Focus has a visible
   two-pixel outline (Focus Visible). Tab moves through the buttons and Enter or Space presses them (Keyboard).

## Behavior

The toolbar holds the selection in its own state, initialised from defaultTimeframe and defaultChartType (default 1m and
candlestick), and reports each change to onTimeframeChange and onChartTypeChange with the exact value. It does not
re-aggregate bars: aggregation is finance/bars, called by the caller when the timeframe changes.

## Keyboard and ARIA

Buttons only: Tab and Shift+Tab move between them; Enter and Space press. The region is named by the label; each group has
an aria-label. No live region is needed, because the chart announces its own change.

## Responsive behavior

The root is an inline-size container named "chart-toolbar". Buttons wrap in a row; from the md breakpoint (640px) the gap
grows from space-2 to space-3.

## Dark-theme token mapping

Button background uses --ds-surface, text --ds-text, border --ds-border; the pressed button uses --ds-color-brand-50 and a
--ds-color-brand-600 border. Light and dark stories set data-theme.

## Browser notes

- Container queries: the md rule uses @container; engines without container queries keep the base gap.
- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- The toolbar is uncontrolled; a caller that needs the selection to follow a route must pass the default and listen to the
  callback. No controlled mode is offered.
- Overflow on very narrow containers wraps rather than collapsing into a menu.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
