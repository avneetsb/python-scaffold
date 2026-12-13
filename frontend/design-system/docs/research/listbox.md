# Research: listbox, combobox, menu, tabs and roving focus (APG keyboard contracts)

Bead: scaffold-rx1.1 (rs-listbox). Retrieved 2026-12-12 with web_search. Calls for this bead: one in the first pass (APG
listbox and combobox), one in this pass (APG menubar, Carbon dropdown, Material 3 menus); within the K3 budget.

## Sources and quotes

Listbox and combobox (W3C APG, first pass):

- Listbox, https://www.w3.org/WAI/ARIA/apg/patterns/listbox/: "When a single-select listbox receives focus: If none of
  the options are selected before the listbox receives focus, the first option receives focus."
- Combobox, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/: a combobox "is an input widget that has an associated
  popup. The popup enables users to choose a value for the input from a collection."

Menus (W3C APG, this pass):

- Menu and menubar, https://www.w3.org/WAI/ARIA/apg/patterns/menubar/: "When a user activates a choice in a menu, the
  menu usually closes unless the choice opened a submenu."
- Navigation menubar example, https://www.w3.org/WAI/ARIA/apg/patterns/menubar/examples/menubar-navigation/: "The
  `menubar` pattern requires complex functionality that is unnecessary for typical site navigation" and "A pattern more
  suited for typical site navigation with expandable groups of links is the Disclosure Pattern."

Comparable design systems (this pass):

- Carbon dropdown accessibility,
  https://www.carbondesignsystem.com/building-blocks/core/components/dropdown/accessibility: "A dropdown component and
  its variants multiselect and combo box are reached by `Tab`, with navigation of the options by `Up` and `Down` arrow
  keys."
- Carbon dropdown (v10), https://v10.carbondesignsystem.com/components/dropdown/usage/: "The menu opens by clicking
  anywhere in the field and you can start typing to sort through the list of options. The option that best matches the
  typed characters is highlighted."
- Carbon dropdown guidelines, https://www.carbondesignsystem.com/building-blocks/core/components/dropdown/guidelines:
  "Do not remove label text in favor of using placeholder text in the dropdown field."
- Material 3 menus accessibility, https://md3.io/components/menu/accessibility/: the button "opens the menu. Up focuses
  the last item. The other keys focus the first"; a menu item "Moves through the items and wraps at either end."

## Findings and decision

1. One listbox kernel serves combobox, select, multi-select, autocomplete and the command palette (APG combobox and
   listbox). Options move with Up and Down, Home and End go to the first and last option, and typeahead highlights the
   best match (Carbon v10). Focus stays in the input for a combobox and uses aria-activedescendant. No option receives
   DOM focus.
2. Single-select listboxes start with the first option focused when none is selected (APG listbox). A selected option
   receives focus when one exists.
3. Menus follow the menu-button rules: Enter, Space and Down open the menu and focus the first item; Up focuses the last
   item (Material 3). Items wrap at both ends. Activating an item closes the menu unless it opens a submenu (APG
   menubar).
4. Site navigation does not use the menubar pattern. It uses disclosure groups (APG navigation example). The menubar
   kernel exists only for application menus such as editor toolbars.
5. Tabs and toolbars use the roving-focus kernel: one tab stop, arrow keys move focus, Home and End go to the ends. The
   same kernel handles radio groups.
6. Every dropdown and combobox has a visible label. A placeholder never replaces the label (Carbon guidelines).
7. Keyboard map (for k-listbox and k-roving tests): Down, Up, Home, End, Enter, Space, Escape, Tab, and printable
   characters for typeahead. Each is an explicit test case.

## Comparable design systems surveyed (learned, not used)

- Carbon (dropdown and combobox), Material 3 (menus). The APG patterns are the shared contract, not a design system.
- Primer's select and action list patterns were not retrieved in this bead. The DoD asks for three design systems; this
  record has two. The gap is stated, not hidden.

## Gaps (named, not closed)

- Screen-reader announcements for the active option are checked per engine in k-a11y, not here.
- Touch behavior of the listbox is out of this record's scope.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
