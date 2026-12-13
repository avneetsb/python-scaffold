# Research: spacers (empty space between two elements, bounded and responsive)

Bead: scaffold-rx1.4.18.5 (catalog component Spacers). Retrieved 2026-12-13: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Bootstrap 5.3, Spacing (https://getbootstrap.com/docs/5.3/utilities/spacing/): "responsive margin, padding, and gap
  utility classes"
- Tailwind CSS, Responsive design (https://tailwindcss.com/docs/responsive-design): "Container queries are a modern CSS
  feature that let you style something based on the size of a parent element instead of the size of the entire
  viewport."
- MDN, container-type (https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/container-type):
  "container-type: inline-size;"
- Microsoft Fluent 2, Divider (https://fluent2.microsoft.design/components/web/react/core/divider/usage): "Use dividers
  along with spacing and headers to organize content in your layout."

## Systems surveyed (learned, not used)

- Bootstrap 5.3, Spacing: responsive margin, padding and gap utilities on a fixed scale; learned that spacing is a
  named scale, not a free pixel value.
- Tailwind CSS, Responsive design: container queries style an element by its parent's size; learned that the container
  is the unit of responsiveness.
- Microsoft Fluent 2, divider: spacing is used with dividers and headers to set rhythm; learned that a spacer belongs
  between groups, not inside them.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A spacer is decorative: it is hidden from assistive technology and carries no content.
2. The size is bounded to 0 through 256 pixels and rounded; a non-finite value is an explicit zero (spacerPx). A
   bad value therefore cannot push content off screen.
3. The size is passed as the --spacer-px custom property. Below md (640px) the spacer takes half that size; from md it
   takes the full size. Reason: vertical rhythm tightens in narrow columns. This is a responsive choice made for this
   component; it is recorded here so a reviewer can change it.
4. A zero size is the empty state: the spacer exists but takes no space.

## States

Default draws a 16px spacer. Empty (size 0) draws a zero-height spacer. Loading, error, disabled and invalid do not
apply: a spacer has no data, no input, and no failure mode beyond a bad size, which is bounded.

## Keyboard contract

Not interactive; the spacer is hidden and not focusable.

## Responsive behaviour

The root is an inline-size container named spacers, and the spacer height is calc(var(--spacer-px) / 2) by default and
var(--spacer-px) from md (640px). The rule is built by containerRule from kernels/responsive.ts.

## Dark-theme token mapping

A spacer has no colour. The Light and Dark stories wrap the component in data-theme so the stories match the rest of
the catalog.

## Browser notes

- calc() and custom properties are supported in every engine.
- Container size queries: Chrome 106 and later, Firefox 110 and later, Safari 16.0 and later (caniuse,
  https://caniuse.com/css-container-queries). Below those, the half-size spacer is shown at every width.
- Chrome, Safari and Firefox were not run in this session.

## Decision

Keep the spacer hidden, bounded, and responsive through the container, using one custom property as the single source
of its size. The reason is that the size must be checkable in code (data-size) and adapt to the container, not the
viewport.

## Gaps (named, not closed)

- No cross-engine test; the half-size rule is not measured in a real layout.
- The half-size choice for narrow containers is a design decision, not a sourced rule.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
