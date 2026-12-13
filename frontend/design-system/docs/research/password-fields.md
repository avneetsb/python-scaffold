# Research: password fields (reveal toggle, autocomplete tokens, paste, requirements versus strength)

Bead: scaffold-rx1.4.3.2 (catalog component Password Fields). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Reveal and attributes (learned, not used):

- GOV.UK password input, https://design-system.service.gov.uk/components/password-input/: `type="password"`,
  `spellcheck="false"`, `autocapitalize="none"`, `autocomplete="current-password"`, and a show or hide button.
- Make Things Accessible password reveal,
  https://www.makethingsaccessible.com/guides/make-an-accessible-password-reveal-input/: the field and the button each
  need "visible labels", "suitable focus indicators" and "decent contrast against the page background".
- GDS blog show-password,
  https://technology.blog.gov.uk/2021/04/19/simple-things-are-complicated-making-a-show-password-option/: "the only way
  to make a password visible is to change the input type from 'password' to 'text'."

Authentication and paste (learned, not used):

- W3C WCAG 3.3.8 Accessible Authentication (Minimum),
  https://w3c.github.io/wcag/understanding/accessible-authentication-minimum: a cognitive function test (such as
  remembering a password) is not required unless a mechanism assists it, for example paste or password-manager support.
- W3C H100, https://www.w3.org/WAI/WCAG22/Techniques/html/H100: "Providing properly marked up email and password
  inputs".
- MDN Passwords, https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Passwords: on registration a
  password manager "will: Recognize when a user is being asked to create" a password.
- Chrome sign-in form, https://developer.chrome.com/docs/modern-web-guidance/guides/forms/autofill-sign-in-form: add
  correct autocomplete values so that browsers can store and fill sign-in details.
- MDN autocomplete, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete: the value is a
  token list or `off`/`on`, a hint to the user agent.

Requirements versus strength (learned, not used):

- Client-Side Form password strength meters,
  https://www.client-side-form.com/accessibility-and-error-ux/aria-live-regions-for-form-errors/accessible-password-strength-meters/:
  requirements are "validation: pass or fail"; strength is "advice, not validation"; NIST SP 800-63B "favors length
  minimums, checking against breached-password lists, and allowing" long entries.

## Findings and decision

1. Reveal: a visible show or hide button with a name, focus, and contrast; the input type changes between `password` and
   `text` (GOV.UK, GDS, MTA).
2. Attributes: `autocomplete="current-password"` on sign-in and `new-password` on registration; `spellcheck="false"`;
   `autocapitalize="none"` (GOV.UK, MDN, Chrome).
3. Paste: allowed, so password managers and paste satisfy 3.3.8 (WCAG 3.3.8).
4. Requirements: length minimum and breached-list check are pass or fail (NIST as quoted); the strength meter is advice
   only (Client-Side Form).

## Conflict and choice

- A strength meter gives visible feedback, but it is advice, not a rule. Choice: show the requirement list as pass or
  fail, and show a strength reading only as advice with a text label, not color alone.

## Comparable systems surveyed (learned, not used)

- GOV.UK Design System, Make Things Accessible, GDS blog, W3C WCAG 3.3.8 and H100, MDN (two pages), Chrome, Client-Side
  Form.

## Gaps (named, not closed)

- The breached-password check needs a server service; the component does not call one.
- Reveal-state announcement by screen readers is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
