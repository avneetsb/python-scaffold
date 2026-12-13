# Research: phone number inputs (accept any format, single field, tel type, presentation-only formatting)

Bead: scaffold-rx1.4.3.7 (catalog component Phone Number Inputs). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Input rules (learned, not used):

- VA.gov telephone input, https://design.va.gov/components/form/telephone-input/: "Let users enter telephone numbers in
  any format familiar to them. Accept extra spaces, hyphens, brackets, and dashes. Allow country and area codes."; "Make
  each label unique".
- eBay evo phone input accessibility, https://opensource.ebay.com/evo-web/components/phone-input/accessibility: the
  textbox "should not be split to multiple input boxes"; the textbox "must have an accessible label";
  `autocomplete=tel-national` is an option with limited assistive-technology support.
- Royal London phone number, https://design.royallondon.com/patterns/phone-number/: a country-code select with
  `autocomplete="tel-country-code"` and a visible label.

Type and keyboard (learned, not used):

- MDN tel input, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/tel: the value "is not
  automatically validated to a particular format", because formats "vary so much around the world".
- DEV phone number fields,
  https://dev.to/mahmoudmustafa/phone-number-fields-that-work-inputmode-autocomplete-bidi-digits-and-screen-readers-3fea:
  `type="tel"` "does almost nothing ... it does not validate, it does not format"; it tells mobile browsers to show a
  keypad.
- web.dev form attributes, https://web.dev/learn/forms/attributes: `inputmode` is the other route to a keypad on touch
  devices.

Formatting and validation (learned, not used):

- i18nagent international phone input,
  https://i18nagent.ai/en/blog/international-phone-number-input-without-country-assumptions: "Use an as-you-type
  formatter only for presentation"; final validation on every keystroke "produces noisy errors and often moves the
  cursor".
- Evil Martians phone inputs, https://evilmartians.com/chronicles/phone-inputs-and-you-the-designers-essential-ui-guide:
  the country code can be stored separately from the national number; "011" can be converted to "+1".

## Findings and decision

1. One text field for the number, not split boxes (eBay evo, VA).
2. Accept any familiar format, with spaces, hyphens, brackets and dashes (VA).
3. `type="tel"` plus `autocomplete="tel"` (or `tel-national` where a country code is separate) for the keypad and
   autofill (MDN, DEV). Validation is done in code.
4. Format only for presentation, on blur, never rewriting the field while typing (i18nagent).
5. A country-code control is a separate labeled select (Royal London, Evil Martians).

## Conflict and choice

- An as-you-type formatter makes numbers easier to read, but it rewrites the field and moves the caret. Choice: accept
  any format while typing; apply display formatting on blur only; store the digits.

## Comparable systems surveyed (learned, not used)

- VA.gov Design System, eBay evo, Royal London Design System, MDN, DEV Community, web.dev, i18nagent, Evil Martians.

## Gaps (named, not closed)

- Country-code data and per-country number rules are out of scope; the preset handles one national format.
- Bidi and right-to-left digit rendering are verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
