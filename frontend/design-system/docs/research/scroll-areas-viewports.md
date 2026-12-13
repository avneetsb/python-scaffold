# Research: scroll areas and viewports (named keyboard-focusable region, scroll progress, empty and loading states)

Bead: scaffold-rx1.4.12.12 (catalog component Scroll areas/Viewports). Retrieved 2026-12-12: full page reads of the MDN
overflow page and the W3C ARIA Authoring Practices pages cited below, within the K3 budget.

## Sources and quotes

MDN overflow (read in full, 2026-12-12, https://developer.mozilla.org/en-US/docs/Web/CSS/overflow):

- "An element that defaults or is explicitly set to visible doesn't have scrollbars, is not user or programmatically
  scrollable, and is not a scroll container."
- "This content is also programmatically scrollable."

MDN position, sticky (read in full, 2026-12-12, https://developer.mozilla.org/en-US/docs/Web/CSS/position):

- "Scrolling elements containing fixed or sticky content can cause performance and accessibility issues."

WCAG 2.2, target size enhanced (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "Make custom targets at least 44 by 44 pixels."

## Findings and decision

1. Only a region that the browser makes scrollable (MDN: overflow `auto` or `scroll`) scrolls; the component sets
   `overflow-y: auto` on the region alone, so short content does not show a bar.
2. The region is keyboard-focusable (`tabIndex` 0) and named ("Scrollable content"), so keyboard users can scroll it with
   the arrow keys without a pointer.
3. Scroll progress is `scrollTop / (scrollHeight - clientHeight)` as a whole percentage, clamped 0 to 100 (`scrollPercent`).
   It is stated in text and reported through `onScrollProgress`.
4. Each row is at least 44 CSS pixels tall (WCAG 2.2 enhanced target size).
5. Empty (no rows), loading and error states are text, a status region and an alert region.

## Conflict and choice

- Scroll progress as a visible percentage versus a bar: the text is announced and needs no colour. Choice: text.

## Responsive behaviour

- Root is an inline-size container named `scrollarea`. Row padding grows from 640 CSS pixels (md). Region height is the
  `height` prop in CSS pixels.

## Dark-theme token mapping

- Row text uses `--ds-text`; the region uses the surface tokens.

## Browser notes

- `overflow-y: auto` and scroll events are standard across Chrome, Safari and Firefox.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12).

## Comparable systems surveyed

- Not completed. No scroll-area design system guidance was read in full for this component in this session.

## Gaps (named, not closed)

- Three scroll-area systems are not surveyed; this record is partial.
- Custom scrollbar styling is not used; the native scrollbar is kept for accessibility.
- Scroll progress accuracy with momentum scrolling is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
