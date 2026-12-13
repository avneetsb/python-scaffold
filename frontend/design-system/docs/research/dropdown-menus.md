# Research: dropdown menus (native select, select-only combobox, option count, placement)

Bead: scaffold-rx1.4.6.1 (catalog component Dropdown Menus). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Pattern and keyboard (learned, not used):

- W3C APG select-only combobox example,
  https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/: "If the combobox is collapsed and
  the user types printable characters, the listbox is displayed and receives accessibility focus via
  `aria-activedescendant`."
- W3C APG listbox pattern, https://www.w3.org/WAI/ARIA/apg/patterns/listbox/: a single-select listbox lets one option be
  chosen; screen readers announce the name, state and position of each option.
- W3C APG combobox pattern, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/: a combobox is "an input widget that has
  an associated popup"; an Open button is optional.

Native or custom and option count (learned, not used):

- USWDS select, https://designsystem.digital.gov/components/select/: use for "about seven to 15 possible options"; fewer
  than seven, use radio buttons.
- Carbon dropdown, https://v10.carbondesignsystem.com/components/dropdown/usage/: three variants, dropdown, multiselect
  and combo box, each with its own purpose.
- CSS-Tricks native and custom select,
  https://css-tricks.com/striking-a-balance-between-native-and-custom-select-elements/: "a select is still our best
  solution in a number of circumstances", such as long lists or tight space; a custom select needs its own keyboard and
  ARIA work.

Placement and menus (learned, not used):

- NN/G menu-design checklist, https://www.nngroup.com/articles/menu-design/: menus should not be hidden "when you have
  plenty of space to display them".
- 216digital accessible menus, https://216digital.com/web-accessibility-making-drop-down-menus-user-friendly/: start
  with semantic HTML; a menu must be "found, opened, moved through and closed with a keyboard".
  the edge of the screen and flips when it would be cut off.

## Findings and decision

1. Native `select` for a single choice from about seven to fifteen options (USWDS, CSS-Tricks); radio buttons for fewer
   (USWDS).
2. A custom select-only combobox only when native styling or behavior is not enough, following the APG keyboard model
   (APG, CSS-Tricks).
3. Options are announced with name, state and position (APG listbox).
4. Placement flips when the menu would be cut off by the screen edge (SAP).
5. Menus are not hidden when there is room to show them (NN/G).

## Conflict and choice

- Native `select` (CSS-Tricks, USWDS) versus custom select-only combobox (APG): the native control is the default and
  gives correct behavior on every platform. Choice: native select for the preset; the APG custom pattern is a later
  option for a styled menu.

## Comparable systems surveyed (learned, not used)

- W3C APG (three pages), USWDS, Carbon Design System, CSS-Tricks, NN/G, 216digital, SAP Design System.

## Gaps (named, not closed)

- Long-list typeahead in the native select is platform-dependent; verified in the cross-engine pass (scaffold-rx1.2.16),
  not here.
- The custom combobox is out of scope for this record and for the preset.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
