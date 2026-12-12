# Research: URL inputs (type url, scheme check, hint text, mobile keyboard)

Bead: scaffold-rx1.4.3.9 (catalog component URL Inputs). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Browser behaviour (learned, not used):

- MDN input type url, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/url: the value is
  validated "to ensure that it's either empty or a properly-formatted URL"; `:valid` and `:invalid` are applied; "This
  doesn't necessarily mean the URL address exists."
- Wufoo HTML5 URL type, https://www.wufoo.com/html5/url-type/: "No browser requires a common protocol like http, https
  or ftp"; a single letter plus a colon such as "a:" is valid in most browsers; mobile Safari shows a keyboard with "/"
  and ".com" keys.

Hint and accessibility (learned, not used):

- Willfarrell form design system, https://design-system.willfarrell.ca/form/input-url: the label asks "What is your
  website URL?", a hint reads "Use the format https://example.org", with `autocapitalize="off"` and `autocomplete` set.
- W3C design system forms, https://design-system.w3.org/styles/forms.html: hint text is linked with `aria-describedby`;
  "Provide hint text when user..." needs it.
- Porsche Design System input URL accessibility,
  https://designsystem.porsche.com/v4.6.0/components/input-url/accessibility/: the message uses `aria-describedby` and a
  `role="status"` or `role="alert"` region announces changes.
- Porsche Design System input URL usage, https://designsystem.porsche.com/v4/components/input-url/usage/: "Use when
  requesting a website URL from the user"; it is better than a generic text input when keyboard and validation matter.
- MDN pattern attribute, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/pattern: a `pattern`
  regex can be set on url fields and is compiled with the `v` flag.

## Findings and decision

1. Keyboard and type: `type="url"` gives the URL keyboard (Wufoo, Porsche).
2. Scheme: the browser accepts "a:" (Wufoo), so the component adds its own check that the value starts with http:// or
   https:// (choice; see conflict).
3. Hint: a visible hint "Use the format https://example.org" linked by `aria-describedby` (Willfarrell, W3C).
4. Error: real text linked to the field, announced with `role="alert"` (Porsche).
5. Attributes: `autocapitalize="off"`, `autocomplete="url"` (Willfarrell).

## Conflict and choice

- The browser's URL check (MDN) accepts any absolute URL, including "a:", while the product needs a web address. Choice:
  keep `type="url"` for the keyboard and validation UI, and add a check for an http or https scheme in our own error
  text. Recorded here; the decision is reversible by changing one regex.

## Comparable systems surveyed (learned, not used)

- MDN (two pages), Wufoo, Willfarrell form design system, W3C design system, Porsche Design System (two pages).

## Gaps (named, not closed)

- Whether a URL resolves is out of scope; no network check is made.
- The `pattern` path is not used, so the mobile keyboard behaviour is verified only from the Wufoo source, not on a
  device.
