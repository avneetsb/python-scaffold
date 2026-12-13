# Research: image grids (alt text for every picture, bounded columns, responsive column count, empty and loading states)

Bead: scaffold-rx1.4.12.5 (catalog component Image grids). Retrieved 2026-12-12: one full page read of the W3C WCAG 2.2
non-text content page, one full read of the MDN grid basic concepts page, and the caniuse container-query table, within
the K3 budget.

## Sources and quotes

W3C WCAG 2.2, Understanding non-text content (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html):

- "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose, except
  for the situations listed below."
- "Create a text alternative for visual and auditory content."

MDN CSS grid layout, basic concepts (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts):

- "This is solved by the minmax() function."
- "By setting grid-auto-rows: minmax(100px, auto); , automatically created rows will be a minimum of 100px tall, and have
  a maximum of auto."

## Findings and decision

1. Every picture has an alt text (WCAG 1.1.1). The `alt` field is required by the type, so a picture cannot be added
   without one. An empty `alt` marks a picture as decorative and is left out of the image role list.
2. Columns are a CSS grid whose count is bounded to 1 to 6 by `gridColumns`, so a bad value cannot make the grid
   unusable. Two columns on narrow containers; the bounded count from 640 CSS pixels (md).
3. Pictures keep a 4 to 3 aspect ratio with `object-fit: cover`, so rows align, and `loading="lazy"` defers off-screen
   pictures.
4. Empty, loading and error states are text, a status region and an alert region.

## Conflict and choice

- Placeholder pictures are data URIs (`placeholderSrc`) so samples need no network or asset files. Real pictures are
  supplied by the caller with their own alt text.

## Responsive behaviour

- Root is an inline-size container named `igrid`. The column count is set through the `--image-columns` custom property
  and applied at md; below md the grid has two columns.

## Dark-theme token mapping

- Grid cells have no chrome of their own; the caption and status text use `--ds-text`. No brand hue on pictures.

## Browser notes

- CSS grid with `minmax` and `aspect-ratio`: standard unprefixed properties used here.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12). Below those, the two-column base layout applies.

## Comparable systems surveyed

- Not completed. Polaris (https://polaris.shopify.com/components/layout-and-structure/card) was fetched but returned no
  grid guidance. No image-gallery design system was read in full for this component in this session.

## Gaps (named, not closed)

- Three image-gallery design systems are not surveyed; this record is partial.
- Lazy loading and decode timing in Chrome, Safari and Firefox are verified in the cross-engine pass (scaffold-rx1.2.16).
- A lightbox or zoom is not part of this component.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
