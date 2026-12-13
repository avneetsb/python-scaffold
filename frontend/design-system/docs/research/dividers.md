# Research: dividers (horizontal rule between sections, optionally labelled)

Bead: scaffold-rx1.4.18.2 (catalog component Dividers). Retrieved 2026-12-13: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Microsoft Fluent 2, Divider (https://fluent2.microsoft.design/components/web/react/core/divider/usage): "A divider
  groups sections of content to create visual rhythm and hierarchy."
- MDN, hr element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/hr): "HTML thematic break
  (horizontal rule) element"
- W3C WAI-ARIA 1.2 (https://www.w3.org/TR/wai-aria-1.2/): "Elements with the role separator have an implicit
  aria-orientation value of horizontal"
- Bootstrap 5.3, Reboot (https://getbootstrap.com/docs/5.3/content/reboot/): "Similar to browser defaults" and "are
  styled via border-top"

## Systems surveyed (learned, not used)

- Microsoft Fluent 2, divider: dividers group sections and are used with spacing and headers, not alone.
- Bootstrap 5.3, Reboot: a horizontal rule is a border-top that inherits its colour from the text colour.
- Atlassian Design, section message (https://atlassian.design/components/section-message/usage): "A section message is
  used to alert users to a particular section of the screen." Learned that a section boundary is a visible break, not
  an alert.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. An unlabelled divider is an hr. MDN defines it as a thematic break, which the browser exposes as a separator.
2. A labelled divider is a role separator named by its label (ARIA 1.2 gives the separator role; its implicit orientation
   is horizontal, which is the default for this component). The label is set into the line with a visible text span.
3. A blank label is the empty state: a plain rule with no text and no named separator.
4. The line colour is the border token, so both themes flip the rule with the surface.

## States

Default with a label draws the labelled separator. Empty (blank label) draws a plain hr with no text. Loading, error,
disabled and invalid are not applicable: a divider carries no data and no input.

## Keyboard contract

Not interactive. A separator is not focusable; no keyboard contract applies.

## Responsive behaviour

The root is an inline-size container named dividers. From md (640px) the rule and the labelled row take more vertical
space and the row gap increases. The rule is built by containerRule from kernels/responsive.ts.

## Dark-theme token mapping

Rules use --ds-border; the label uses --ds-text-muted. Both flip under [data-theme="dark"]. The Light and Dark stories
wrap the component in data-theme.

## Browser notes

- Chrome, Safari and Firefox support hr and role separator natively.
- Container size queries: Chrome 106 and later, Firefox 110 and later, Safari 16.0 and later (caniuse,
  https://caniuse.com/css-container-queries). Below those, the base spacing applies.
- Chrome, Safari and Firefox were not run in this session.

## Decision

Use the native hr for the plain case and a labelled role separator for the named case, so screen readers announce the
label and the plain rule needs no ARIA.

## Gaps (named, not closed)

- No cross-engine test.
- The label is set into the line with a visible text span; no contrast measurement for --ds-text-muted in dark theme.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
