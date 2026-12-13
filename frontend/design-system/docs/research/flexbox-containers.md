# Research: flexbox containers (direction and alignment, column when narrow, unsupported settings named)

Bead: scaffold-rx1.4.12.9 (catalog component Flexbox containers). Retrieved 2026-12-12: full page read of the MDN
flexible box layout basic concepts page, and the MDN container-queries guide, within the K3 budget.

## Sources and quotes

MDN flexible box layout, basic concepts (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts):

- "When working with flexbox you need to think in terms of two axes — the main axis and the cross axis."
- "The main axis is defined by the flex-direction property, and the cross axis runs perpendicular to it."
- "Choose column or column-reverse and your main axis will run in the block direction, from the top of the page to the
  bottom."

MDN container queries (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries):

- "Container queries are an alternative to media queries, which apply styles to elements based on viewport size or other
  device characteristics."

## Findings and decision

1. Direction is set on the main axis (MDN): `row` or `column`. Other values fall back to `row`, as `safeDirection` does.
2. Alignment is set on the cross axis: `start`, `center` or `end` map to `flex-start`, `center` and `flex-end`. Other
   values fall back to `start`.
3. Below 640 CSS pixels the box is a column; from 640 CSS pixels (md) it uses the requested direction and alignment,
   through custom properties set on the box.
4. An unsupported setting is named in a status message that states the value used, so the reader is told about the
   fallback rather than seeing a silently different layout.
5. Children get a 44 CSS pixel minimum height so interactive children stay touchable.

## Conflict and choice

- Silent fallback versus a named fallback: a silent fallback hides a bad input. Choice: name the fallback in a status
  message.

## Responsive behaviour

- Root is an inline-size container named `flexbox`. Column below 640 CSS pixels; requested direction from 640 CSS pixels.

## Dark-theme token mapping

- The box has no surface of its own; children inherit `--ds-text`. The status message uses `--ds-text`.

## Browser notes

- Flexbox and custom properties are standard unprefixed properties.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12). Below those, the column base layout applies.

## Comparable systems surveyed

- Microsoft Learn layout panels (read in full in bento-grids.md, which names StackPanel and Grid as the XAML panels).
- Not completed: no design system's flex container guidance was read in full for this component in this session.

## Gaps (named, not closed)

- Three flex-container guidance sources are not surveyed; this record is partial.
- `wrap` and gap behaviour are not configurable here; wrapping is on in the base layout.
- Cross-engine flex behaviour is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
