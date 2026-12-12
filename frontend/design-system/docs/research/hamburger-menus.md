# Research: hamburger menus (menu button with aria-expanded, labeled trigger, links in the menu, focus behavior)

Bead: scaffold-rx1.4.7.10 (catalog component Hamburger Menus). Retrieved 2026-12-12: one full page read (W3C APG
Navigation Menu Button example) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

W3C APG Navigation Menu Button example (read in full, 2026-12-12,
https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-links/):

- "The menu items are made from HTML links, so they maintain their HTML link behaviors."
- "The menuitem role is on the HTML a element contained by each li element so link behaviors are available when focus is
  set on the menu item."
- "A down arrow icon is included to help users understand that the button opens a menu."
- "The label for the button is provided by the text content of the button element."
- "Indicates the button opens a menu" (`aria-haspopup`); "Refers to the menu element controlled by the menu button"
  (`aria-controls`); "Optional attribute: assistive technology users can operate the menu if not present."
- Keyboard: "Closes the menu. Sets focus to the menu button." (Escape); "Moves focus to the next menu item with a label
  that starts with the typed character if such an menu item exists."
- "a border is used to ensure the button has a visible boundary when high contrast mode is enabled."

Search snippets (2026-12-12, not read in full):

- Better Design hamburger menu, https://better-design.com/blog/hamburger-menu: "A hamburger menu is a three-line button
  that hides navigation."
- UX Collective accessible hamburger menu, https://uxdesign.cc/create-an-accessible-hamburger-menu-869b0301cfd7: "Use
  aria-expanded to communicate whether the menu is open or closed."
- Mada accessible main menu (WCAG 2.2), https://ictaccess.mada.org.qa/ui-accessible-component/en/menu.html: a responsive
  navigation menu "perceivable, operable, understandable, and robust".

## Findings and decision

1. The trigger is a `button` whose text (or accessible name) says what it opens; an icon alone is not enough (APG).
2. `aria-expanded` states open or closed; `aria-controls` names the menu (APG, UX Collective).
3. Menu items are links, each a `menuitem` inside a list item, so link behavior is kept (APG).
4. Escape closes the menu and returns focus to the button (APG).
5. The trigger has a visible border and focus indicator for high-contrast modes (APG).

## Conflict and choice

- A three-line icon as the only label (Better Design) versus a text name on the button (APG): the text name is kept, the
  icon is decorative. Choice: button with visible text "Menu" or an equivalent accessible name.

## Comparable systems surveyed

- W3C APG Navigation Menu Button (read in full), Better Design, UX Collective, Mada (snippets).

## Gaps (named, not closed)

- The Better Design, UX Collective and Mada pages were not read in full.
- The menu-button role treatment is for application-style menus; site navigation uses the links model (see
  top-navigation-bars.md).
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
