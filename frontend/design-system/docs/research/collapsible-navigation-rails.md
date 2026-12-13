# Research: collapsible navigation rails (icon-only collapsed state, accessible names, aria-expanded toggle, 2x text)

Bead: scaffold-rx1.4.7.7 (catalog component Collapsible Navigation Rails). Retrieved 2026-12-12: one full page read
(Material Design 3 navigation rail accessibility) and one browser search (five results, snippets only), within the K3
budget.

## Sources and quotes

Material Design 3 navigation rail accessibility (read in full, 2026-12-12,
https://m3.material.io/components/navigation-rail/accessibility):

- "The target area for expanded navigation rails spans the full width of the container, even though the active indicator
  visually hugs the content."
- use a filled icon for the active destination and outlined icons for inactive destinations (paraphrase); "Active and inactive icon
  colors need sufficient contrast against the container."
- initial focus lands on the first interactive item, and Tab or the arrow keys then move between items (paraphrase)
- the accessibility label for a navigation item is typically the same as the adjacent text label (paraphrase)
- "To remain accessible, ensure the full label is always visible on-screen at up to 2x text sizing. Beyond this size,
  text can truncate."
- Keyboard: Tab or the arrow keys navigate between interactive elements (paraphrase); "Space / Enter: Selects an interactive element".

Search snippets (2026-12-12, not read in full):

- Material navigation rail guidelines, https://m3.material.io/components/navigation-rail/guidelines: "The menu button
  can transition between the collapsed and expanded navigation rails."
- Inspo AI sidebar navigation, https://www.inspoai.io/blogs/sidebar-navigation-design: "Collapsible groups should use
  buttons with aria-expanded. In collapsed mode, keep accessible names on icon links with aria-label or visually ..."
- Kombai side navigation, https://kombai.com/glossary/side-navigation/: "Give icon-only rail items an accessible name,
  and show the label on hover and ..."
- Vaadin issue 13504, https://github.com/vaadin/web-components/issues/13504: a collapsed side nav "hides all items
  rather than making them icon-only" (a reported gap in a third-party component).

## Findings and decision

1. A collapse control is a button with `aria-expanded`; its name stays fixed (Inspo AI; the toggle pattern in
   sidebars.md).
2. In the icon-only state each item keeps its text as the accessible name (M3 labelling rule; Inspo AI, Kombai).
3. The selected destination uses a filled icon and a non-color cue, with contrast of the icon against its container
   (M3).
4. Labels remain fully visible at up to 2x text size; beyond that they may truncate (M3).
5. Tab and arrow keys move between items; Space or Enter selects (M3).
6. Collapsed mode must not hide all items (Vaadin issue as a negative example).

## Conflict and choice

- Icon-only collapsed state with labels on hover (Kombai) versus a visible label always: the accessible name is kept in
  both states, and the visible label is hidden only in the collapsed state. Choice: collapsed rail shows icons, each
  with its text as accessible name; labels show on hover and focus.

## Comparable systems surveyed

- Material Design 3 (read in full), Inspo AI, Kombai, Vaadin (issue), Material guidelines (snippet).

## Gaps (named, not closed)

- The Inspo AI, Kombai and guidelines pages were not read in full.
- The hover and focus label reveal is verified in the cross-engine pass (scaffold-rx1.2.16), not here.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
