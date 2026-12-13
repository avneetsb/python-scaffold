# Research: date pickers (native date input, format hint, dialog calendar, dual path)

Bead: scaffold-rx1.4.5.1 (catalog component Date Pickers). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Pattern and keyboard (learned, not used):

- W3C APG date picker dialog example, https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/:
  an input plus a button opens a dialog with a calendar grid; "if the input field is empty, or does not contain a valid
  date, then the current date is focused in the calendar".
- USWDS date picker accessibility tests, https://designsystem.digital.gov/components/date-picker/accessibility-tests/:
  "Date picker elements are accessible using only keyboard"; "does not trap keyboard focus".
- BC Government date picker, https://www2.gov.bc.ca/gov/content/digital/design-system/components/date-picker:
  "Individually-selectable and editable segments"; helper text describing the format; an error message.

Native input (learned, not used):

- MDN input type date, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date: the appearance
  "varies based on the browser and operating system"; the value is normalized to `yyyy-mm-dd`.
- Can I Use date and time input types, https://caniuse.com/input-datetime: support widely available across modern
  browsers.
- Pikaday, https://pikaday.dbushell.com/: "If you absolutely must use a calendar widget then it's wise to use the native
  input."

Format and dual path (learned, not used):

- USWDS date picker, https://designsystem.digital.gov/components/date-picker/: a hint "mm/dd/yyyy" linked with
  `aria-describedby`.
- Carbon date picker guidelines,
  https://www.carbondesignsystem.com/building-blocks/core/components/date-picker/guidelines: the format "in parentheses
  inline with the label or as helper text".
- DX Playbook date picker, https://dx-playbook.toyota-europe.com/cds/components/forms/date-picker/: "Treat the picker as
  a dual-path control: typing and tapping should both work"; validate on blur with an error that gives the expected
  format.

## Findings and decision

1. Native `type="date"` as the default input: keyboard, mobile picker and value normalization come from the platform
   (MDN, Pikaday).
2. Visible format hint linked by `aria-describedby` (USWDS, Carbon); the hint names the format for the platform used.
3. Dual path: typing and a calendar both work; a calendar, where shipped, is a dialog that focuses the current or
   entered date (APG, DX Playbook).
4. Validation on blur, with an error that states the expected format (DX Playbook).
5. Focus is not trapped (USWDS).

## Conflict and choice

- A custom segmented date entry (BC) versus the native input (MDN, Pikaday): the native input gives the most reliable
  keyboard and mobile behavior across engines. Choice: native input with a format hint; a custom calendar dialog is a
  later, separate step.

## Comparable systems surveyed (learned, not used)

- W3C APG, USWDS (two pages), BC Government, MDN, Can I Use, Pikaday, Carbon Design System, DX Playbook (Toyota Europe).

## Gaps (named, not closed)

- The calendar dialog is not shipped here; the APG example is recorded for the later step.
- Platform picker appearance differs by OS; verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
