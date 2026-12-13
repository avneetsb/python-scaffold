# Research: expandable panels (a bordered titled panel that opens and closes, disabled, empty, loading and error states)

Bead: scaffold-rx1.4.17.3 (catalog component Expandable panels). Retrieved 2026-12-12 by full page reads of the W3C ARIA
Authoring Practices disclosure pattern, the Carbon accordion usage page and the Primer Details documentation, with the
WCAG 2.2 target size pages.

## Sources and quotes

W3C APG disclosure pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/):

- "The element that shows and hides the content has role button."
- "When the content is visible, the element with role button has aria-expanded set to true."
- "Optionally, the element with role button has a value specified for aria-controls that refers to the element that
  contains all the content that is shown or hidden."

Carbon accordion usage (read in full, 2026-12-12, https://carbondesignsystem.com/components/accordion/usage/):

- "The chevron points down to indicate collapsed and up to indicate expanded."
- "In addition to the collapsed and expanded states, accordions also have interactive states for focus, hover, and
  disabled."

Primer Details (read in part, 2026-12-12, https://primer.style/components/details):

- "Details is a styled component to enhance the native behaviors of the <details> element."

WCAG 2.2 target size, enhanced (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):
"Make custom targets at least 44 by 44 pixels."

## Findings and decision

1. A panel is a disclosure in a bordered card. The title is the button; the body is the region the button controls.
   This is the APG disclosure contract, as in collapsible-sections.md.
2. The visual difference from a collapsible section is the card: the panel is a bordered surface (`ds-card`), so it
   reads as a separate unit next to other panels. Behaviour and states are the same.
3. Carbon lists disabled as an interactive state. The native `disabled` attribute keeps the title out of the tab order
   and stops toggling, matching the choice in accordions.md.
4. Empty, loading and error states apply inside the body when open, as in collapsible-sections.md.
5. The title button is at least 44 by 44 CSS pixels.

## Keyboard and ARIA contract (APG)

- Tab and Shift+Tab move to the title button; Enter and Space toggle it.
- Button: `aria-expanded`, `aria-controls` to the body; the body is labelled by the button.

## Responsive behaviour

- Root is an inline-size container named `expandable`. From 640 CSS pixels (md), the title button gets wider horizontal
  padding. Below that, the base padding applies.

## Dark-theme token mapping

- Card surface and border: `ds-card`, which uses `--ds-surface` and `--ds-border`; both flip in dark theme.
- Title and body text inherit the page text colour (`--ds-text` in both themes).

## Browser notes

- Native button, `aria-expanded`, `aria-controls` and `disabled` are supported in Chrome, Safari and Firefox.
- Container queries: caniuse (fetched 2026-12-12, https://caniuse.com/css-container-queries) lists size container
  queries as supported in Chrome 106 and later, Safari 16.0 and later, and Firefox 110 and later.
- The cross-engine keyboard pass is tracked under scaffold-rx1.2.16. It was not run in a browser in this session.

## Comparable systems surveyed

- Carbon accordion (above): chevron state, multiple open, interactive disabled state.
- Primer Details (above): a styled disclosure over the native details element.
- W3C APG disclosure (above): reference pattern.

## Decision and reason

A bordered disclosure built on the APG pattern, with native `disabled`. A native `<details>` element would not give the
state callback the component reports, so it is not used.

## Gaps (named, not closed)

- The body has no max height or scroll; long content grows the card.
- The disclosure logic is duplicated from collapsible-sections.tsx (see the gap in collapsible-sections.md).
- Screen reader behaviour was not tested with a real assistive technology in this session.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
