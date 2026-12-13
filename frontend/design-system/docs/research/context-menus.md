# Research: context menus (keyboard parity with right-click, focus into the menu, Escape returns focus, menu roles)

Bead: scaffold-rx1.4.7.3 (catalog component Context Menus). Retrieved 2026-12-12: one full page read (W3C APG Menu and
Menubar pattern) and search snippets, within the K3 budget.

## Sources and quotes

W3C APG Menu and Menubar pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/menubar/):

- "A menu is usually opened ... by invoking a command, such as Shift + F10 in Windows, that opens a context specific
  menu."
- "When a menu opens, or when a menubar receives focus, keyboard focus is placed on the first item."
- "Tab and Shift + Tab do not move focus into a menu. Unlike a menubar, a menu is not visually persistent, and authors
  are responsible for ensuring focus moves to an item inside of a menu when the menu opens."
- "Escape: Close the menu that contains focus and return focus to the element or context, e.g., menu button or parent
  menuitem, from which the menu was opened."
- "Any key that corresponds to a printable character (Optional): Move focus to the next item in the current menu whose
  label begins with that printable character."
- Roles: "The element serving as the menu has a role of either menu or menubar"; items have role menuitem,
  menuitemcheckbox or menuitemradio; "When a menu item is disabled, aria-disabled is set to true."
- a role=menu element needs an accessible name, from aria-labelledby or from aria-label (paraphrase)

Search snippets (2026-12-12, not read in full):

- CoreUI keyboard context menu position, https://coreui.io/blog/keyboard-context-menu-position/: "A right-click tells a
  custom context menu where to open. Shift+F10 ..." (keyboard gestures must be handled explicitly).
- Microsoft Old New Thing, https://devblogs.microsoft.com/oldnewthing/20110809-00/?p=9943/: "Shift+F10 and right-click
  both generate the WM_CONTEXTMENU message, and therefore the same menu-displaying code is invoked."
- GitHub forty-cdk issue 7, https://github.com/tutkli/forty-cdk/issues/7: APG requires "Shift+F10 and the dedicated
  ContextMenu key to also open the menu, anchored at the ..." (a reported gap in a third-party component).

## Findings and decision

1. A context menu opens from right-click, the ContextMenu key and Shift+F10 (APG; Microsoft; forty-cdk issue).
2. Focus moves to the first item on open; Tab does not enter the menu (APG).
3. Arrow keys move between items; Enter activates and closes; Escape closes and returns focus to the invoking element
   (APG).
4. The menu has role menu and its items menuitem; disabled items use aria-disabled (APG).
5. Printable characters move focus to the next item beginning with that character (APG, optional).

## Conflict and choice

- Right-click only (common in custom menus) versus keyboard parity (APG, Microsoft): keyboard parity is required for
  keyboard users. Choice: the menu opens from a trigger button and from Shift+F10 and the ContextMenu key on the target,
  with focus moved to the first item.

## Comparable systems surveyed

- W3C APG Menu and Menubar (read in full), CoreUI, Microsoft Old New Thing, forty-cdk (issue).

## Gaps (named, not closed)

- The CoreUI and forty-cdk snippets were not read in full.
- Anchoring the menu at the pointer or the focused element is a positioning detail, verified in the cross-engine pass
  (scaffold-rx1.2.16).
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
