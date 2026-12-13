# Research: time pickers (native time input, step granularity, AM/PM, dropdown intervals)

Bead: scaffold-rx1.4.5.3 (catalog component Time Pickers). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Input and format (learned, not used):

- Material Design 3 time pickers,
  https://m3.material.io/components/time-pickers/guidelines: an input time
  picker uses (paraphrase; the page was not readable from this session) keyboard
  entry; a 12-hour clock has an AM/PM selector.
- Dell time picker, https://www.delldesignsystem.com/components/time-picker: the input "includes an input mask to
  correctly format the time" with helper text.
- BC Government time field, https://www2.gov.bc.ca/gov/content/digital/design-system/components/time-field:
  "Individually-selectable and editable segments"; "A time value accepts only a single value, not a range"; a date
  picker is used for a date-time.

Native time and granularity (learned, not used):

- MDN input type time, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/time: the `step` value
  for time is "given in seconds"; the default granularity is one minute.
- MDN step attribute, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/step: `step` sets the
  interval for spinner buttons and validation.

Choice of control (learned, not used):

- USWDS time picker, https://designsystem.digital.gov/components/time-picker/: select menus are "the UI of last resort";
  plain text input is more appropriate for entering an exact time (paraphrase).
- Agriculture Design System, https://design-system.agriculture.gov.au/patterns/ask-users-for-dates-and-times: a time
  input is for "an exact and arbitrary time"; a time picker is "a composition of combobox" for "a predefined list of
  consistent time intervals".
- Visa date and time selectors, https://design.visa.com/components/date-selector/usage/: use the native time selector
  for time of day.
- Eleken time picker, https://www.eleken.co/blog-posts/time-picker-ux: dropdowns are "ideal for ... common, standard
  intervals (e.g., booking systems with fixed time slots)".

## Findings and decision

1. Native `type="time"` for an exact time of day (Visa, Agriculture, USWDS); the platform gives the keypad and picker.
2. Granularity: `step="60"` (one minute) so the value is a whole minute (MDN). Seconds are not shown unless the caller
   asks for them.
3. A visible format hint for 12-hour versus 24-hour, linked by `aria-describedby` (M3, Dell).
4. A dropdown of fixed slots is a separate component for booking-style intervals (Eleken, Agriculture); a free time
   entry is not a dropdown (USWDS).
5. A single time value; a range is two inputs or a range component (BC).

## Conflict and choice

- Fixed-interval dropdown (Eleken) versus free native entry (Visa, Agriculture): the preset is for an exact time, so the
  native input is used. Fixed slots are a later component.

## Comparable systems surveyed (learned, not used)

- Material Design 3, Dell Design System, BC Government, MDN (two pages), USWDS, Agriculture Design System, Visa Product
  Design System, Eleken.

## Gaps (named, not closed)

- The 12-hour display is platform-dependent; verified in the cross-engine pass (scaffold-rx1.2.16), not here.
- Time zones are out of scope.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
