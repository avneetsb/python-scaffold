# Research: currency inputs (locale parsing, minor units, affix, inputmode decimal)

Bead: scaffold-rx1.4.3.5 (catalog component Currency Inputs). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Usage (learned, not used):

- Changi Airport Runway currency input,
  https://design.changiairport.com/latest/components/inputs/currency/enterprise-OytECrhV: "Keep the currency code
  visible at all times"; "Prefix the input with a currency symbol"; "Ensure numeric-only input and format with thousands
  separators".
- gov.cy currency amount, https://gov-cy.github.io/govcy-design-system-docs/patterns/currency-amount/: "Use a numeric
  text input"; a fixed width suited to the maximum length; decide whether decimals are allowed.
- Felinesoft currency, https://querkmachine.github.io/FSForms/components/currency: the field uses `type="number"` for
  validation but hides the stepper controls, and "Allow the user to use the thousand" separators.

Storage and mobile (learned, not used):

- UX Patterns currency input, https://uxpatterns.dev/patterns/forms/currency-input: "Store the raw numeric value
  internally; only show the formatted version"; `inputmode="decimal"`; "Format on blur rather than on every keystroke".
- Etch money input, https://etch.co/blog/money-input: a currency symbol or code as a prefix affix "is especially helpful
  for mobile or touch".

Locale parsing (learned, not used):

- Client-Side Form locale-aware inputs,
  https://www.client-side-form.com/validation-logic-schema-integration/input-masking-and-formatting/locale-aware-number-and-currency-inputs/:
  use the app's configured locale, not only `navigator.language`; "Parse leniently, then check strictly"; "Store money
  as integer minor units".
- css-is-awesome i18n recipes, https://cssisawesome.com/docs/recipes/i18n-number-currency/: "1,234.5 in en-US is 1.234,5
  in de-DE"; a hand-written `toFixed()` breaks for other locales; use `Intl.NumberFormat`.
- numberparrot, https://kwy404.github.io/numberparrot/parse-localized-number-javascript.html: `parseFloat` on a
  localized string gives the wrong value; fr-FR uses a narrow no-break space (U+202F) as the group separator.
- randombits parsing, https://randombits.dev/articles/number-localization/parsing: read the group and decimal symbols
  from `formatToParts` before parsing.

## Findings and decision

1. Field: a text input with `inputmode="decimal"`, not `type="number"` (gov.cy, UX Patterns); the number type breaks
   locale grouping (numberparrot).
2. Affix: the currency code or symbol shown before the field and kept visible (Changi, Etch).
3. Parse: derive group and decimal symbols from `Intl.NumberFormat.formatToParts` for the app locale, then parse, then
   check strictly (randombits, Client-Side Form).
4. Store: integer minor units, not a float (Client-Side Form).
5. Format on blur, not on each keystroke (UX Patterns).

## Conflict and choice

- `type="number"` gives validation and min/max but breaks localized grouping (Felinesoft, numberparrot); a text field
  with `inputmode="decimal"` and locale parsing keeps the separators correct. Choice: text field with locale parsing.
  The min and max checks are done in code.

## Comparable systems surveyed (learned, not used)

- Changi Airport Group Runway, gov.cy, Felinesoft Form Patterns, UX Patterns for Developers, Etch, Client-Side Form,
  css-is-awesome, numberparrot, randombits.

## Gaps (named, not closed)

- Currency conversion and rounding rules per currency (for example zero-decimal currencies) are out of scope for the
  component.
- Screen-reader reading of formatted amounts is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
