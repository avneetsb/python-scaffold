# Research: datetime pickers (datetime-local, local time without offset, separate fields, screen-reader support)

Bead: scaffold-rx1.4.5.4 (catalog component Datetime Pickers). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Value and semantics (learned, not used):

- MDN input type datetime-local,
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/datetime-local: the UI "varies in general
  from browser to browser"; the value represents "a local date and time, not necessarily the user's local date and
  time".
- MDN date and time formats, https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Date_and_time_formats: "No
  information about the time zone is included in the string; the date and time is presumed to be in the user's local
  time zone."
- WHATWG HTML Standard, https://html.spec.whatwg.org/multipage/input.html: the Local Date and Time state represents "a
  string representing a local date and time, with no time-zone offset information".

Support (learned, not used):

- a11ysupport datetime-local, https://a11ysupport.io/tech/html/input(type-datetime-local)_element: screen-reader support
  is "partial (46/51)" and voice control "partial (10/28)" in the recorded tests, with results up to seven years old.
- Lily DateTime Local Input, https://lilydesignsystem.com/components/date-time-local-input/: `aria-label` is used "since
  there is no visible `<label>` element", a weaker naming route.

Separate or combined (learned, not used):

- Maersk input date, https://designsystem.maersk.com/components/input-date/: "Use separate fields by default. Use the
  Input Group only when the date and time are one moment"; separate fields when "Each field needs its own hint or error
  message".
- Oracle FusionFX input date, https://www.oracle.com/webfolder/ux/middleware/richclient/guidelines5/inputDate.html: a
  date and time can be shown as one text field with a picker.
- Prism date picker, https://prism-design.supernova-docs.io/latest/web/inputs-and-forms/date-picker/overview-aH6oIylB: a
  time input with an AM/PM toggle and a read-only "Timezone: PST" indicator.

## Findings and decision

1. Value: a local date and time with no offset; the caller states the time zone separately (MDN, WHATWG).
2. Structure: separate native date and time inputs with their own visible labels, combined into one value in code
   (Maersk default). This avoids the partial screen-reader support of `datetime-local` (a11ysupport).
3. Time zone: a read-only indicator beside the control when the moment matters (Prism).
4. Every field keeps its own hint or error (Maersk).

## Conflict and choice

- A single `datetime-local` (MDN, WHATWG) versus separate native fields (Maersk, a11ysupport): the separate fields are
  chosen because the single control's screen-reader support is partial in the recorded tests. The single control remains
  a later option if support improves.

## Comparable systems surveyed (learned, not used)

- MDN (two pages), WHATWG HTML Standard, a11ysupport, Lily Design System, Maersk Design System, Oracle FusionFX, Prism
  Design System.

## Gaps (named, not closed)

- Screen-reader behavior of the chosen separate fields is verified in the cross-engine pass (scaffold-rx1.2.16), not
  here.
- Time-zone conversion is out of scope; the component reports local time without an offset.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
