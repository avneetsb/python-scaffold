# Research: navigation drawers (modal dialog, Escape, focus return, inert page, sidebar variant)

Bead: scaffold-rx1.4.7.8 (catalog component Navigation Drawers). Retrieved 2026-12-12: one full page read (Chrome Modern
Web Guidance navigation drawer) and one browser search (five results, snippets only), within the K3 budget. The Material
3 drawer pages returned no text and are not used.

## Sources and quotes

Chrome for Developers, Navigation Drawer (read in full, 2026-12-12,
https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/navigation-drawer):

- "It is opened from a trigger button and dismissed by swiping the panel off-screen, tapping the dimmed backdrop,
  activating an explicit Close button inside the panel, or pressing Escape."
- "Only ever a drawer: use a `<dialog>` element opened with `showModal()`. The browser makes the rest of the page inert,
  exposes the drawer as a modal dialog to assistive technologies, handles Escape, and restores focus on close."
- "The drawer's close button has an autofocus attribute so that this control receives focus when the drawer is opened."
- Sidebar variant: "popover="manual" is REQUIRED; do not use popover="auto" or "hint", as their built-in light-dismiss
  would also fire mid-swipe." Handle Escape with a keydown listener on document and move focus back to the trigger after
  closing.

Search snippets (2026-12-12, not read in full):

- Material Design 2 navigation drawer, https://m2.material.io/components/navigation-drawer/web: "Modal drawer ... Close
  the drawer when an item is activated ... key is escape."
- Compound drawer accessibility,
  https://compound.thephoenixgroup.com/latest/components/components/drawer/accessibility-x3IAikKB-x3IAikKB: "When the
  drawer opens, move focus to an appropriate element (typically the close button or first interactive element)."
- ReUI drawer, https://reui.io/components/drawer: focus management, roles and Escape are handled by the underlying
  library; "Ensure DrawerTitle and DrawerDescription are present."

## Findings and decision

1. A drawer is a modal `dialog` with `showModal()` when it is only a drawer: inert page, Escape, focus return (Chrome).
2. Focus moves into the drawer on open, to the close button or first interactive item (Chrome, Compound).
3. Activating a destination closes the drawer; the explicit Close button and the backdrop are also dismiss paths (M2
   snippet, Chrome).
4. Where the drawer also becomes a sidebar, use `popover="manual"` with JavaScript-handled modality and Escape (Chrome).
5. The drawer is labeled with a title (ReUI).

## Conflict and choice

- A plain `aside` that stays open (sidebar-like) versus a modal drawer: the modal dialog gives inert-page and focus
  behavior for free. Choice: modal `dialog` for the catalog drawer; the sidebar variant is a separate, later decision.

## Comparable systems surveyed

- Chrome Modern Web Guidance (read in full), Material Design 2, Compound, ReUI, Jahia moonstone issue (snippets).

## Gaps (named, not closed)

- Material 3 drawer pages returned no text; M3 drawer rules are not claimed.
- Swipe-to-dismiss is not shipped; only the explicit close and Escape paths are in scope.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
