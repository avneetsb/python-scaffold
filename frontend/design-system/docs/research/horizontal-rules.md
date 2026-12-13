# Research: horizontal-rules (thin rule separating content, optionally inset)

Bead: scaffold-rx1.4.18.3 (catalog component Horizontal rules). Retrieved 2026-12-13: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- MDN, hr element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/hr): "HTML thematic break
  (horizontal rule) element"
- W3C WAI-ARIA 1.2 (https://www.w3.org/TR/wai-aria-1.2/): "Elements with the role separator have an implicit
  aria-orientation value of horizontal"
- Bootstrap 5.3, Reboot (https://getbootstrap.com/docs/5.3/content/reboot/): "Similar to browser defaults" and "are
  styled via border-top"
- Microsoft Fluent 2, Divider (https://fluent2.microsoft.design/components/web/react/core/divider/usage): "Use dividers
  along with spacing and headers to organize content in your layout."

## Systems surveyed (learned, not used)

- Bootstrap 5.3, Reboot: the rule is styled by border-top and inherits colour from the text, so it follows the theme.
- Microsoft Fluent 2, divider: a rule is used with spacing and headers, so its margins come from the spacing scale.
- Atlassian Design, section message (https://atlassian.design/components/section-message/usage): a boundary separates
  content by section. Learned that a rule is a break, not a message.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A rule is an hr: MDN gives it the thematic-break meaning, and the browser exposes it as a separator.
2. The rule is styled with a border-top from the border token and no background, so it reads in both themes.
3. The inset option stops the rule short of the edges with the space-4 token, set inline so it is the single source of
   the inset. From md (640px) the block margin is space-5; the inset itself does not change.
4. A rule carries no content, so its empty state is the bare separator; loading, error, disabled and invalid do not apply.

## States

Default is a full-width rule. Inset is the rule with inline margins. There is no data, so no loading or error state.

## Keyboard contract

Not interactive; the separator is not focusable.

## Responsive behaviour

The root is an inline-size container named horizontal-rules. From md (640px) the block margin is larger; the inset is
unchanged. The rule is built by containerRule from kernels/responsive.ts. Container queries are an alternative to media
queries (MDN), so the breakpoint follows the container.

## Dark-theme token mapping

The rule colour is --ds-border, which flips under [data-theme="dark"]. The Light and Dark stories wrap the component in
data-theme.

## Browser notes

- hr and role separator are supported in every engine (MDN, quoted above).
- Container size queries: Chrome 106 and later, Firefox 110 and later, Safari 16.0 and later (caniuse,
  https://caniuse.com/css-container-queries). Below those, the base margins apply.
- Chrome, Safari and Firefox were not run in this session.

## Decision

Use the native hr with a token border, so the rule needs no ARIA and follows the theme.

## Gaps (named, not closed)

- No cross-engine test.
- The inset values are design-system choices from the spacing scale, not measured against a reference.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
