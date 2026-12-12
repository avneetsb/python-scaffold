# Research: horizontal tabs (tablist and tab roles, arrow keys with a single tab stop, Home and End, aria-selected, tabpanel)

Bead: scaffold-rx1.4.7.11 (catalog component Horizontal Tabs). Retrieved 2026-12-12: one full page read (W3C APG Tabs
pattern), within the K3 budget.

## Sources and quotes

W3C APG Tabs pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):

- "When focus moves into the tab list, places focus on the active tab element. When the tab list contains the focus,
  moves focus to the next element in the page tab sequence outside the tablist."
- Horizontal: "Left Arrow: moves focus to the previous tab. If focus is on the first tab, moves focus to the last tab."
  "Right Arrow: Moves focus to the next tab. If focus is on the last tab element, moves focus to the first tab."
- "Home (Optional): Moves focus to the first tab." "End (Optional): Moves focus to the last tab."
- "If the tab list is horizontal, it does not listen for Down Arrow or Up Arrow so those keys can provide their normal
  browser scrolling functions."
- Roles and states: "The element that serves as the container for the set of tabs has role tablist"; each tab has role
  tab and `aria-controls` referring to its tabpanel; "The active tab element has the state aria-selected set to true and
  all other tab elements have it set to false"; each tabpanel has `aria-labeledby` referring to its tab.
- Note: "It is recommended that tabs activate automatically when they receive focus as long as their associated tab
  panels are displayed without noticeable latency."

## Findings and decision

1. A tablist contains tab elements; each tab controls one tabpanel (APG).
2. The tab list is a single Tab stop; arrow keys move between tabs; Home and End jump to the ends (APG).
3. Active tab has `aria-selected="true"`; the others `false`; each panel is labeled by its tab (APG).
4. Arrow activation is optional; manual activation (Enter or Space) is acceptable, automatic activation only when panels
   are preloaded (APG).
5. The tablist is labeled (APG).

## Conflict and choice

- Automatic versus manual activation: APG recommends automatic only when panels are instant. Choice: manual activation
  (Enter or Space) by default, because catalog panels may not be preloaded.

## Comparable systems surveyed

- W3C APG Tabs (read in full).

## Gaps (named, not closed)

- Only the APG page is used; other design systems were not searched for this child.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
