# Research: mega menus (disclosure dropdowns of links, Esc and focus-out close, no menu role, hover caveat)

Bead: scaffold-rx1.4.7.2 (catalog component Mega Menus). Retrieved 2026-12-12: one full page read (W3C APG disclosure
navigation example) and four search snippets, within the K3 budget.

## Sources and quotes

W3C APG disclosure navigation example (read in full, 2026-12-12,
https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/):

- "it does not use the WAI-ARIA menu role. ... Typical site navigation does not need all the keyboard interactions
  specified by the menu and menubar pattern."
- "the list that contains them is wrapped in a navigation landmark"; "the set of links controlled by each button is
  contained within a list nested inside the item with the controlling button."
- "If a dropdown is open and focus is inside the navigation region, pressing Esc will close the dropdown. Moving focus
  out of the navigation region also closes an open dropdown. Implementing this Esc behavior is necessary to meet the
  WCAG 2.1 1.4.13: Content on Hover or Focus criterion."
- Keyboard: "If focus is on a disclosure button, activates the button, which toggles the visibility of the dropdown";
  Arrow keys, Home and End are optional and "supplement, but do not replace, tabbing among buttons and links".

Search snippets (2026-12-12, not read in full):

- UX4G mega menu, https://ux4g.gov.in/components/mega-menu: "dropdown menus that appear when users hover or click on a
  navigation option. Use Mega Menu for large navigation sets with 5 or more top-level" items.
- The Hangline accessible navigation menu,
  https://www.thehangline.com/how-to-design-an-accessible-navigation-menu-wcag-best-practices/: "Ensure the entire mega
  menu panel is reachable via Tab navigation. Provide a close button inside the mega menu for touch and keyboard users."
- Navbar Gallery mega menu, https://www.navbar.gallery/blog/best-mega-menu-navigation-designs: "The ARIA spec has clear
  guidelines for disclosure navigation patterns, which is the pattern most mega menus follow. Mobile: you need a
  separate" layout.
- Durctools accessible mega menu, https://www.durctools.uk/F-Menu/: a mega menu with hover support "optimized for
  accessibility" and a mobile-friendly mode.

## Findings and decision

1. A mega menu is a set of disclosure buttons, each controlling a nested list of links inside a `nav` landmark (APG).
2. No menu or menubar role: the links remain ordinary Tab-reachable links (APG).
3. Esc closes an open dropdown, and focus leaving the navigation closes it (APG, WCAG 1.4.13).
4. Arrow and Home/End keys are optional and do not replace Tab (APG).
5. Use a mega menu only for five or more top-level sections (UX4G); the mobile layout is separate (Navbar Gallery).
6. Hover opens a panel only as a convenience; the same panel must open on click or Enter, not hover alone (WCAG 1.4.13
   via APG).

## Conflict and choice

- Hover-open panels (Durctools) versus click-only disclosure (APG): hover is less reliable for touch and keyboard users.
  Choice: click or Enter disclosure as the primary path; hover is not required.

## Comparable systems surveyed

- W3C APG disclosure navigation (read in full), UX4G, The Hangline, Navbar Gallery, Durctools (snippets).

## Gaps (named, not closed)

- The snippets for UX4G, The Hangline, Navbar Gallery and Durctools were not read in full.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
- The mobile layout is not shipped; it needs a separate decision.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
