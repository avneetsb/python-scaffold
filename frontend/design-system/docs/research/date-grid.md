# Research: date grid kernel (APG date picker keyboard, locale-aware week start and labels via Intl)

Bead: scaffold-rx1.2.9 (date grid kernel). Retrieved 2026-12-12 with web_search. Calls for this record: one (three
queries), within the K3 budget of 8.

## Sources and quotes

APG pattern (this pass; learned, not used):

- APG date picker dialog, https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/: "The dialog
  contains a calendar that uses the grid pattern to present buttons that enable the user to choose a day from the
  calendar." and when opened with no valid date, "the current date is focused".
- APG combobox date picker, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/: the dialog
  "contains an implementation of the grid pattern for displaying a calendar and enabling selection of a date."
- APG grid pattern, https://www.w3.org/WAI/ARIA/apg/patterns/grid/: "Right Arrow: Moves focus one cell to the right. If
  focus is on the right-most cell in the row, focus does not move."

Keyboard map (this pass; learned, not used):

- Accessible Data Interfaces,
  https://www.accessible-data-interfaces.com/core-aria-keyboard-navigation-for-data-uis/accessible-date-and-time-data/date-picker-grid-keyboard-pattern/:
  "arrow keys move by day, Up and Down by week, Page Up and Page Down by month, Shift+Page Up/Down by year, Home and End
  to week start and end."
- Frontend Master date picker design, https://allahabadi.dev/frontend-system-design/components/date-picker/: "Roving
  tabindex One cell has tabindex=\"0\", the rest are -1." and "First day of week from Intl.Locale.prototype.weekInfo.
  Hardcoded Sunday is wrong in most of the world."

Layout and locale (this pass; learned, not used):

- Pool Ortega, https://www.poolortega.com/en/blog/calendar-week-start-intl-locale: "If the week starts on Sunday, the
  offset is just that number. If it starts on Monday, everything shifts by one." (leading offset of day 1).
- CSS-Tricks, https://css-tricks.com/making-calendars-with-accessibility-and-internationalization-in-mind/: weekday
  names are formatted with Intl.DateTimeFormat in both long and short forms, so the grid is labeled for the user's
  locale.

## Findings and decision

1. Semantics (date-grid bead): the calendar is a dialog containing a grid; rows are rows and days are gridcells (APG).
   The month and year heading labels the grid.
2. Focus (date-grid bead): one cell is in the tab order and the rest are -1 (roving tabindex). When opened with no valid
   date, the current date receives focus (APG).
3. Keys (date-grid bead): arrows move by day and by week, PageUp and PageDown by month, Shift plus PageUp and PageDown
   by year, Home and End to the start and end of the week, Enter selects, Escape closes (Accessible Data Interfaces,
   APG). Arrows stop at the grid edge (APG grid).
4. Week start (date-grid bead): the first day of the week comes from Intl.Locale weekInfo, never a hard-coded Sunday
   (Frontend Master). The leading offset is computed from that first day (Pool Ortega).
5. Labels (date-grid bead): weekday names and month names come from Intl.DateTimeFormat in long and short forms
   (CSS-Tricks).

## Comparable systems surveyed (learned, not used)

- APG (W3C date picker, combobox and grid examples); Accessible Data Interfaces (keyboard map); Frontend Master
  (component design); Pool Ortega and CSS-Tricks (locale layout). These are accessibility references and design
  write-ups, not design systems. The deviation is stated here.

## Gaps (named, not closed)

- Engine support for Intl.Locale weekInfo is not checked here; it is a browser-matrix question for the cross-engine
  config (scaffold-rx1.2.16).
- Time-zone-aware date selection is not in scope; dates are calendar dates without time.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
