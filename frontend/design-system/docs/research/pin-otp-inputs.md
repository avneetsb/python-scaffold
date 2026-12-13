# Research: PIN and OTP inputs (single real field, numeric mode, one-time-code, paste)

Bead: scaffold-rx1.4.3.3 (catalog component PIN/OTP Inputs). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Structure (learned, not used):

- Chrome SMS OTP form, https://developer.chrome.com/docs/modern-web-guidance/guides/forms/sms-otp-form: "Always use a
  single `<input>` element rather than splitting digits across multiple boxes."; use `type="text"` with
  `inputmode="numeric"`, "Never use `type="number"` for OTP codes", because a code "may contain leading zeros".
- Bootstrap OTP input, https://getbootstrap.com/docs/6.0/forms/otp-input/: "a single real text field that is visually
  rendered as separate digit slots"; "a single `<input>` backs the whole field, so assistive technology announces one
  field, not one per digit".
- web.dev SMS OTP form, https://web.dev/articles/sms-otp-form: a `<form>` with `autocomplete="one-time-code"`,
  `inputmode="numeric"`, `pattern="\d{6}"` and `required`; "Use the `<form>` element ... it works in all browsers".

Accessible authentication (learned, not used):

- W3C WCAG 3.3.8 Accessible Authentication (Minimum),
  https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum: a cognitive function test is not
  required unless a mechanism such as paste or autofill assists it.
- W3C F109, https://www.w3.org/WAI/WCAG22/Techniques/failures/F109: failure when the site "prevent[s] password or code
  re-entry in the same format" (blocking paste or autofill of a code).

## Findings and decision

1. Control: one real `<input>` for the whole code, visually segmented into slots (Bootstrap, Chrome). Screen readers
   announce one field.
2. Mode: `type="text"` with `inputmode="numeric"`; never `type="number"` (Chrome, web.dev).
3. Token: `autocomplete="one-time-code"` so the OS can fill the SMS code (web.dev).
4. Length and format: `pattern` of the expected digit count, `required`, inside a `<form>` (web.dev).
5. Paste: allowed; blocking paste is a failure (F109).

## Conflict and choice

- Separate digit boxes look like a PIN pad, but split inputs break autofill and paste. Choice: one real field with
  visual slots, as Bootstrap and Chrome recommend. The visual slot layer is a presentation choice; it must not change
  the accessible name or the value.

## Comparable systems surveyed (learned, not used)

- Chrome modern web guidance, Bootstrap 6.0, web.dev, W3C WCAG 3.3.8, W3C F109.

## Gaps (named, not closed)

- Slot rendering across engines (selection highlight and caret in the slots) is verified in the cross-engine pass
  (scaffold-rx1.2.16), not here.
- SMS delivery and resend timing are out of scope for the component.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
