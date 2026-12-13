# Research: month and year pickers (native month input, YYYY-MM value, bounded range, grid alternative)

Bead: scaffold-rx1.4.5.5 (catalog component Month/Year Pickers). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Value and native input (learned, not used):

- MDN input type month, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/month: the value "is
  a string whose value is in the format `YYYY-MM`"; the feature "is not Baseline" in some widely used browsers.
- Simple Code month picker, https://geraldnguyen.github.io/posts/2022/12/simple-code-effective-ui-month-picker/: the
  built-in `type="month"` gives "less control over the picker's appearance, but the code is much cleaner", and
  localization is free; `min`, `max` restrict the range.

Grid and value (learned, not used):

- Nova Month field, https://nova.eliagroup.io/latest/components/forms/month-uFoC6h56: "Typed or picked: users can type
  the value or choose it in the month picker"; the format is month and year.
- Protocore MonthPicker, https://pds.protocore.io/components/inputs/month-picker/: an inline 12-month grid with a year
  header; "disabled cells stay keyboard-reachable" when a range is bounded.
- Vega MonthField, https://vega-ui.dev/components/month-field/: the value is the ISO first day of the month.
- Vize month picker, https://vizejs.dev/guide/ui/month-picker/index.html: a WAI-ARIA grid with year paging.

Dropdowns and steppers (learned, not used):

two dropdowns plus a button trade off a second click against year changes.

- Luke Wroblewski, https://www.lukew.com/ff/1950/dropdowns-should-be-the-ui-of-last-resort: "Dropdowns Should be the UI
  of Last Resort".
- APG date picker combobox, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/: an
  illustrative example; testing with assistive technology is essential.

## Findings and decision

1. Native `type="month"` with the value `YYYY-MM`, the platform's picker and localization (MDN, Simple Code).
2. Typed entry is allowed alongside the picker (Nova).
3. Bounds with `min` and `max`; out-of-range months are refused, not silently moved (Simple Code, Protocore).
4. The stored value is a month string; a first-of-month date is derived in code when a date is needed (Vega).
5. A custom 12-month grid is a later, separate component (Protocore, Vize) for a bespoke layout.

## Conflict and choice

- Native month input (MDN, Simple Code) versus a custom grid (Protocore, Vize): the native input is reliable on every
  engine and mobile; the grid adds styling the preset does not need. Choice: native month input now.

## Comparable systems surveyed (learned, not used)

- MDN, Simple Code, Nova Design System, Protocore, Vega UI, Vize, UX Stack Exchange, Luke Wroblewski, W3C APG.

## Gaps (named, not closed)

- Platform month-picker appearance varies; verified in the cross-engine pass (scaffold-rx1.2.16), not here.
- Support of `type="month"` is not Baseline in all widely used browsers (MDN); the fallback text entry is verified
  later.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
