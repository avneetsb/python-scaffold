# Research: aspect-ratio-boxes (content kept at a fixed width:height proportion)

Bead: scaffold-rx1.4.18.6 (catalog component Aspect ratio boxes). Retrieved 2026-12-13: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- MDN, aspect-ratio (https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio): "The box's
  preferred aspect ratio is the specified ratio of width / height"
- Tailwind CSS, aspect-ratio (https://tailwindcss.com/docs/aspect-ratio): "Utilities for controlling the aspect ratio of
  an element."
- Bootstrap 5.3, Ratios (https://getbootstrap.com/docs/5.3/helpers/ratio/): "Perfect for responsively handling video or
  slideshow embeds based on the width of the parent."
- Bootstrap 5.3, Breakpoints (https://getbootstrap.com/docs/5.3/layout/breakpoints/): "Breakpoints are customizable widths
  that determine how your responsive layout behaves across device or viewport sizes in Bootstrap."

## Systems surveyed (learned, not used)

- Tailwind CSS, aspect-ratio: utilities for fixed ratios, including a 16 / 9 video ratio; learned that the ratio is a
  named value, not a height.
- Bootstrap 5.3, Ratios: keeps an embed at a ratio based on the width of its parent; learned that the parent width
  drives the box, which matches the container model used here.
- Bootstrap 5.3, Breakpoints: viewport-based widths; learned, and not used, because this component adapts to its
  container and not the viewport.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. The ratio is applied with the aspect-ratio property (MDN): width / height of the preferred box.
2. A ratio is valid when both parts are positive finite numbers. An invalid ratio falls back to 1:1 (safeRatio) and the
   box is marked data-invalid="true", so the fallback is visible in the markup and not silent.
3. The box keeps its ratio whatever it holds, so the empty state is the box itself with a note that there is no content.
4. Loading and error replace the content in place; the box keeps its ratio so the layout does not jump.

## States

Default shows the content at 16:9. Invalid marks the box and falls back to 1:1. Empty (no children) shows "No content
to show." inside the box. Loading is a status region reading "Loading content…" and sets aria-busy. Error is an alert.
Disabled and not applicable: the box carries no control.

## Keyboard contract

Not interactive; the box is not focusable. Content inside it follows its own contract.

## Responsive behaviour

The root is an inline-size container named aspect-ratio-boxes. The box fills the container width; from md (640px) its
maximum width is 640px, so a wide container does not give a video frame the whole page. The rule is built by containerRule
from kernels/responsive.ts.

## Dark-theme token mapping

The box background is --ds-surface-muted and its text is --ds-text; both flip under [data-theme="dark"]. The Light and
Dark stories wrap the component in data-theme.

## Browser notes

- aspect-ratio (caniuse, https://caniuse.com/mdn-css_properties_aspect-ratio): Chrome 88 and later, Firefox 89 and
  later, Safari 15 and later.
- Container size queries: Chrome 106 and later, Firefox 110 and later, Safari 16.0 and later. Below those, the 640px
  maximum width applies at every width.
- Chrome, Safari and Firefox were not run in this session.

## Decision

Use the aspect-ratio property with a validated ratio and mark an invalid one, so the layout is correct and the fallback
is visible. The reason is that a bad ratio must not silently change the proportion of a media frame.

## Gaps (named, not closed)

- No cross-engine test; the aspect-ratio support range is from caniuse, not from running the engines.
- The 640px maximum width is a design-system value, not a sourced rule.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
