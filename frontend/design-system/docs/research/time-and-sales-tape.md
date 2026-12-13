# Research: time and sales tape (executed trades, newest first, with tick direction)

Bead: scaffold-rx1.5.2.9 (catalog component Time and sales tape). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Tape Delta, order book widget (https://tapedelta.com/docs/web-app/terminal/widgets/orderbook): "the spread in the middle
  and recent trades below".
- MDN, log role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role): "The log role is
  used to identify an element that creates a live region where new information is added in a meaningful order and old
  information may disappear."
- W3C WCAG 2.2, Pause, Stop, Hide (https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html): "For any moving,
  blinking or scrolling information that (1) starts automatically, (2) lasts more than five seconds, and (3) is presented
  in parallel with other content".
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the only
  visual means of conveying information".

## Systems surveyed (learned, not used)

- Tape Delta lists recent trades under its order book, which is the tape's place in a trading screen. The DoD asks for three
  design systems; a tape is a trading-screen convention, so the trading product is the comparator here. The deviation is
  stated here. No code is copied.

## Findings and decision

1. Prints are ordered by time, newest first. Equal times keep their arrival order. Each price is rounded to the tick before
   it is compared, so a print that differs only off the grid is not shown as a tick.
2. Each print's direction is the comparison with the print before it in time: up, down, or no change. The first print has
   no earlier print and says "First print". The comparison uses the streaming kernel's change rule.
3. The direction is written in words (Up tick, Down tick, No change), so color is not the only cue (WCAG Use of Color).
4. The tape is a log (ARIA log role): new prints are added in order and old ones may leave the view. Its live region is set
   to off, so each print is not announced; a reader moves through the list at their own pace.
5. The tape does not move on its own. Its list scrolls only when the reader scrolls it, so the moving-content rule of WCAG
   2.2.2 (pause, stop, hide) is not triggered. A tape that scrolled itself would need a pause control.
6. The time is shown in the chosen time zone (UTC by default) with a 24-hour clock, and the element carries the ISO time.

## States

Default shows four prints: 14:00:00 at $100.00 (first print), 14:00:01 at $100.25 (up tick), 14:00:02 at $100.25 (no change)
and 14:00:03 at $99.75 (down tick). Empty says "No prints yet."

## Keyboard and ARIA

The list is an ordered list with role log and aria-live off, named by the label. Each row carries its time in a time element
with a datetime attribute. The tape has no control. Its list scrolls inside a fixed height, so it is a tab stop (tabIndex 0) and a keyboard
reader can scroll it with the arrow keys once it has focus.

## Responsive behavior

The root is an inline-size container named "time-and-sales-tape". From the md breakpoint (640px) the column gap grows from
space-2 to space-4 and the row gap from space-1 to space-2. The list keeps a maximum height of 24rem and scrolls inside it.

## Dark-theme token mapping

Text uses --ds-text and --ds-text-muted through the shared tokens. The direction is written in words, so no semantic color
is needed and nothing needs a per-theme override. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the wider column gap stays at the base value.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The tape is a static render of the prints it is given. A live tape needs the streaming kernel for coalescing; that wiring
  is not built, and the list is not capped to a number of prints.
- Time zone conversion uses Intl with the zone name supplied by the caller; the instrument's own session zone is not read.
- Trade side (buyer or seller initiated) is not in the model and is not shown.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
