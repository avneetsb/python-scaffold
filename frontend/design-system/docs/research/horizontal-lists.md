# Research: horizontal lists (one row that scrolls sideways, snap to start, keyboard reach, empty and loading states)

Bead: scaffold-rx1.4.12.2 (catalog component Horizontal lists). Retrieved 2026-12-12: full page reads of the MDN scroll
snap and overflow pages, the Carbon tabs accessibility page and the W3C ARIA Authoring Practices tabs pattern, with the
caniuse container-query table, within the K3 budget.

## Sources and quotes

MDN scroll snap basic concepts (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap/Basic_concepts):

- "The scroll snap feature lets you define the snap positions"
- "Before you can define scroll snapping, you need to enable scrolling on a scroll container."

MDN overflow (read in full, 2026-12-12, https://developer.mozilla.org/en-US/docs/Web/CSS/overflow):

- "An element that defaults or is explicitly set to visible doesn't have scrollbars, is not user or programmatically
  scrollable, and is not a scroll container."

Carbon tabs accessibility (read in full, 2026-12-12, https://carbondesignsystem.com/components/tabs/accessibility/):

- "For scrollable tablists, where the number of tabs exceeds the horizontal space, the keyboard navigation does not
  change."
- "Arrow keys move between tabs in the tablist (wrapping from last back to first) and scroll automatically to keep the
  focused tab visible."

W3C ARIA APG tabs pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):

- "Left Arrow : moves focus to the previous tab."

## Findings and decision

1. Overflow is handled by scrolling, not by wrapping: the row keeps one line and `overflow-x: auto` reveals the rest
   (MDN overflow: a scroll container must be scrollable).
2. The row is a focusable region (`tabIndex` 0) with an accessible name, so keyboard users can scroll it with arrow
   keys. Carbon's scrollable tablist keeps its keyboard model when tabs overflow; the same rule holds here.
3. Items snap to the start edge (`scroll-snap-type: x mandatory`, `scroll-snap-align: start`), which MDN describes as
   the way to define where a scroll container may end.
4. Each item is at least 44 CSS pixels tall (WCAG 2.2 enhanced target size, from the vertical-lists record).
5. Empty, loading and error states are text or status/alert regions, as in vertical lists.

## Conflict and choice

- Arrow-key item focus (APG tabs model) versus a scroll region: items here are read-only labels, so the APG tabs
  model does not apply. Choice: one focusable scroll region, arrow keys scroll it natively.
- Items that act (chips or tabs) would need the APG tabs or listbox contract; that is not this component.

## Responsive behaviour

- Root is an inline-size container named `hlist`. From 640 CSS pixels (md), items keep a minimum width of 160 CSS
  pixels so labels do not squeeze. Below that, items size to their text.

## Dark-theme token mapping

- Row text uses `--ds-text`; the row surface uses the surface tokens. No brand hue sits on row text.

## Browser notes

- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12, https://caniuse.com/css-container-queries). Below those, the base item sizes apply.
- Scroll snap and overflow scrolling are used with the standard unprefixed properties.

## Comparable systems surveyed

- Carbon (read in full, the tabs accessibility page above).
- W3C APG tabs (read in full).
- Fluent 2 tabs usage (https://fluent2.microsoft.design/components/web/react/core/tabs/usage), read in part; it has no
  scrolling quote used here.

## Gaps (named, not closed)

- Scroll snap support in Safari and Firefox was not checked against a caniuse table for `scroll-snap-type` in this
  session; it is verified in the cross-engine pass (scaffold-rx1.2.16).
- No overflow menu is provided for very long rows; the row scrolls instead.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
