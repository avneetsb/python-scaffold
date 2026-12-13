# Research: vertical-dividers (thin vertical rule between side-by-side items, optionally labelled)

Bead: scaffold-rx1.4.18.4 (catalog component Vertical dividers). Retrieved 2026-12-13: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C WAI-ARIA 1.2 (https://www.w3.org/TR/wai-aria-1.2/): "Elements with the role separator have an implicit
  aria-orientation value of horizontal"
- Microsoft Fluent 2, Divider (https://fluent2.microsoft.design/components/web/react/core/divider/usage): "A divider
  groups sections of content to create visual rhythm and hierarchy."
- Bootstrap 5.3, Reboot (https://getbootstrap.com/docs/5.3/content/reboot/): "Similar to browser defaults" and "are
  styled via border-top"

## Systems surveyed (learned, not used)

- Microsoft Fluent 2, divider: a divider groups sections; learned that a divider exists to group, not to decorate.
- Bootstrap 5.3, Reboot: the rule is a border that follows the text colour; learned that a rule should inherit theme.
- Atlassian Design, section message (https://atlassian.design/components/section-message/usage): "A section message is
  used to alert users to a particular section of the screen." Learned that a labelled boundary names the section it
  separates.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A vertical rule between side-by-side items is decorative unless it separates named groups. The ARIA 1.2 separator
   role has an implicit orientation of horizontal, so a vertical separator must state aria-orientation="vertical".
2. A labelled divider is a vertical role separator named by its label. An unlabelled divider is decorative: aria-hidden,
   with no role, so it adds nothing to the accessibility tree.
3. The rule is a 1px-wide border-token line that stretches to the row height; the root keeps a minimum height so a
   stretched rule does not collapse.

## States

Default with a label is the named separator. Empty (blank label) is the decorative rule. Loading, error, disabled and
invalid do not apply: the rule carries no data and no input.

## Keyboard contract

Not interactive; a separator is not focusable.

## Responsive behaviour

The root is an inline-size container named vertical-dividers. From md (640px) the root minimum height is 32px and the
rule is 2px wide. The rule is built by containerRule from kernels/responsive.ts.

## Dark-theme token mapping

The rule colour is --ds-border, which flips under [data-theme="dark"]. The Light and Dark stories wrap the component in
data-theme.

## Browser notes

- aria-orientation and role separator are supported by every engine that exposes ARIA.
- Container size queries: Chrome 106 and later, Firefox 110 and later, Safari 16.0 and later (caniuse,
  https://caniuse.com/css-container-queries). Below those, the base width applies.
- Chrome, Safari and Firefox were not run in this session.

## Decision

Keep the decorative case invisible to assistive technology and expose only the labelled case as a vertical separator.
The reason is that a rule with no label carries no information, and a screen reader announcing it would be noise.

## Gaps (named, not closed)

- No cross-engine test.
- The 1px and 2px widths are design-system values, not measured against a reference.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
