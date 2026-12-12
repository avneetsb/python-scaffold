# Research: scrollable tabs (single row, scroll by default, scroll the selected tab into view, edge affordance, selection rules)

Bead: scaffold-rx1.4.7.13 (catalog component Scrollable Tabs). Retrieved 2026-12-12: one full page read (Chrome Modern
Web Guidance, Tabbed interfaces), one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

Chrome for Developers, Tabbed interfaces (read in full, 2026-12-12,
https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/tabs):

- "Keep tabs on a single row. DO NOT wrap them onto multiple rows: wrapped rows make the tab order and the selected tab
  hard to follow."
- "When the tabs are wider than the available space, either scroll the tablist or move the tabs that don't fit into a
  popup menu."
- "Scrolling keeps every tab in the tablist and in the keyboard order, and works with touch swiping. ... Use it by
  default, and always on touch-first interfaces."
- "Make the tablist a horizontal scroll container: display: flex, overflow-x: auto, and flex: none on the tabs so they
  never shrink."
- "On every selection change, scroll the selected tab into view with scrollIntoView({ block: 'nearest', inline:
  'nearest', container: 'nearest' })."
- "Hide the scrollbar and fade out each edge of the tablist that has more tabs beyond it."
- "Default to selection follows focus. ... Use selection by activation instead when showing a panel has a cost the user
  should opt into."
- "Do not indicate the selected tab with color alone (WCAG 1.4.1). Add a shape, such as an underline."
- "Do not add aria-controls to the tabs: no screen reader uses it."

Search snippets (2026-12-12, not read in full):

- Material Design 3 tabs accessibility, https://m3.material.io/components/tabs/accessibility: "When a set of tabs cannot
  fit on screen, scrollable tabs are used. To navigate between scrollable tabs, users swipe the set left or right."
- Chrome GitHub guide,
  https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-components/tabs/guide.md: "An overflow
  menu shows the names of all hidden tabs at once."
- Accessibility Insights, https://accessibilityinsights.io/info-examples/web/scrollable-region-focusable/: "scrollable
  content is keyboard accessible only if the scrollable element is focusable or contains a focusable element."

## Findings and decision

1. Tabs stay on one row; overflow is handled by scrolling by default (Chrome, M3).
2. The tablist is a horizontal scroll container; tabs do not shrink (Chrome).
3. The selected tab is scrolled into view on every selection change, within the tablist only (Chrome).
4. An edge affordance (fade) shows that more tabs exist beyond an edge (Chrome).
5. Scrollable content is reachable by keyboard through the tabs themselves (Accessibility Insights).
6. Selection follows focus by default (Chrome).

## Conflict and choice

- Scrolling (Chrome default, M3) versus an overflow menu (Chrome, Chrome GitHub guide): scrolling keeps every tab in the
  keyboard order, so it is the choice; an overflow menu is a later option for pointer-heavy tab sets.

## Comparable systems surveyed

- Chrome Modern Web Guidance (read in full), Material Design 3 (snippet), Chrome GitHub guide (snippet), Accessibility
  Insights (snippet).

## Gaps (named, not closed)

- The fade and scroll-timeline techniques are CSS-only enhancements; cross-engine checks belong to scaffold-rx1.2.16.
- The overflow menu is not shipped.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
