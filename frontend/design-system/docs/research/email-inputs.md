# Research: email inputs (type, autocomplete, 254 characters, error text, server validation)

Bead: scaffold-rx1.4.3.8 (catalog component Email Inputs). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Field and attributes (learned, not used):

- GOV.UK email addresses, https://design-system.service.gov.uk/patterns/email-addresses/: set `type="email"` "so that
  devices display the correct keyboard", `spellcheck="false"`, `autocomplete="email"`; make the field accommodate "up to
  254 characters"; allow paste.
- UX Patterns Guide email entry, https://uxpatternsguide.com/agent/patterns/email-address-entry.md: allow browser
  autofill, plus addressing, subdomains, long addresses and uncommon domains; explain why the address is needed.

Error and suggestion (learned, not used):

- W3C Understanding 3.3.3 Error Suggestion, https://www.w3.org/WAI/WCAG21/Understanding/error-suggestion.html: where an
  error is detected and a fix is known, "the suggestions are provided to the user".
- Accessibility.build form validation, https://accessibility.build/guides/accessible-form-validation: the error is real
  text, the field is marked invalid, and the two are linked so a screen reader reads the message when focus reaches the
  field; a hint given up front prevents errors (3.3.2).
- USWDS email address, https://designsystem.digital.gov/patterns/create-a-user-profile/email-address/: check for an "@"
  preceded and followed by one or more characters; use client-side and server-side validation together.

Browser validation (conflict):

- WP Accessibility knowledge base, https://wpaccessibility.org/docs/topics/forms/feedback/html-form-validation/: "form
  validation by the browser is not sufficiently accessible"; add custom client-side validation.
- MDN Constraint Validation, https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation: browser
  checks "doesn't remove the need for validation on the server side".
- MDN client-side form validation,
  https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation: a custom
  `aria-live="polite"` error region is shown in the example.

## Findings and decision

1. Attributes: `type="email"`, `autocomplete="email"`, `spellcheck="false"`, a 254-character maximum (GOV.UK).
2. Format check: a light client check for "@" with characters on both sides (USWDS); the full format is left to the
   server (MDN).
3. Error text: custom, real text tied to the field with `aria-describedby`, marked `aria-invalid`, and announced
   politely (WP, accessibility.build, MDN).
4. Suggestion: when a common typo is detected, a correction is suggested in the error text (3.3.3); no suggestion is
   invented when none is known.
5. Input: paste and autofill are allowed; plus addressing and subdomains are not rejected (uxpatternsguide).

## Conflict and choice

- Browser validation: WP Accessibility and MDN disagree about whether to rely on the browser's bubble. Choice: keep the
  native type and attributes, set `noValidate` on the form, and show our own accessible error text. Both sides are
  satisfied: the keyboard and the mobile keyboard come from the type; the message comes from our text.

## Comparable systems surveyed (learned, not used)

- GOV.UK Design System, USWDS, UX Patterns Guide, W3C WCAG, accessibility.build, WP Accessibility, MDN (two pages).

## Gaps (named, not closed)

- Server-side email deliverability and confirmation are out of scope for the component.
- The rejection of valid but unusual addresses is not tested against a real corpus here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
