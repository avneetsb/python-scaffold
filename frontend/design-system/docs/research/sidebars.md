# Research: sidebars (persistent nav landmark, collapse by user intent only, aria-current, aria-expanded children)

Bead: scaffold-rx1.4.7.6 (catalog component Sidebars). Retrieved 2026-12-12: one full page read (Jumbo Kompas side
navigation guidelines) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

Jumbo Kompas side navigation guidelines (read in full, 2026-12-12,
https://design.jumbo.com/latest/core-components/navigation/side-navigation/guidelines-sSUnx3uW):

- "Never collapse the navigation automatically without user intent. Only the toggle/menu button changes the collapsed
  state."
- the active item is shown by a left-edge yellow indicator bar, not by colour alone (paraphrase)
- "Disabled items are not focusable and do not respond to pointer events."
- "Each NavigationItem renders either an `<a>` (when to is provided) or a `<button>` ... The selected item carries
  aria-current="page"."
- "Items with children expose aria-expanded to communicate their open/closed state."
- "In collapsed mode, the icon carries the label as its accessible name so screen readers announce the destination."
- "The collapse toggle button carries a descriptive aria-label and aria-expanded that update in sync with the panel
  state."
- "The `<nav>` landmark has a descriptive aria-label ... when multiple navigation landmarks exist on the same page."
- Use when: "4 or more primary sections"; avoid when "3 or fewer sections" (a tab bar or links is lighter).

Search snippets (2026-12-12, not read in full):

- Webiano sidebar navigation, https://webiano.digital/knowledge-base/design/ui-design/sidebar-navigation/: "a vertical
  menu fixed to the left or right edge of a screen that lists a product's main destinations".
- Accessibility.build menu guide, https://accessibility.build/guides/accessible-menu: when the WAI-ARIA menu pattern
  actually applies (snippet only).

## Findings and decision

1. A `nav` landmark with a descriptive label; more than one landmark needs distinct labels (Jumbo).
2. Links or buttons in the Tab order, with `aria-current="page"` on the selected item and a non-color indicator (Jumbo,
   WCAG 1.4.1).
3. Collapse changes only by a user control with `aria-expanded` and a label that updates; no automatic collapse (Jumbo).
4. Children expand inline with `aria-expanded` (Jumbo).
5. In collapsed mode, each item keeps its text as the accessible name (Jumbo).
6. A sidebar is for four or more sections; fewer sections use links or tabs (Jumbo).

## Conflict and choice

- Menu-role semantics (accessibility.build snippet) versus site-navigation links: the navigation links model is kept, as
  in top-navigation-bars.md. Choice: plain links or buttons with `aria-current`, no menu roles.

## Comparable systems surveyed

- Jumbo Kompas (read in full), Webiano, accessibility.build (snippets).

## Gaps (named, not closed)

- The Webiano and accessibility.build pages were not read in full.
- The left or right placement preference is a product decision; the Jumbo rule is left-edge.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
