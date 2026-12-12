# Research: vertical tabs (vertical tablist, Up and Down arrows, aria-orientation, tabpanel labelling)

Bead: scaffold-rx1.4.7.12 (catalog component Vertical Tabs). Retrieved 2026-12-12: the W3C APG Tabs pattern, read in
full earlier this session (2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), within the K3 budget. No new
fetch was needed.

## Sources and quotes

W3C APG Tabs pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):

- "When a tab list has its aria-orientation set to vertical: Down Arrow performs as Right Arrow is described above. Up
  Arrow performs as Left Arrow is described above."
- "If the tablist element is vertically oriented, it has the property aria-orientation set to vertical. The default
  value of aria-orientation for a tablist element is horizontal."
- "If the tab list is horizontal, it does not listen for Down Arrow or Up Arrow so those keys can provide their normal
  browser scrolling functions."
- Tab: "When focus moves into the tab list, places focus on the active tab element."
- "The active tab element has the state aria-selected set to true and all other tab elements have it set to false."
- "When the tabpanel does not contain any focusable elements or the first element with content is not focusable, the
  tabpanel should set tabindex="0" to include it in the tab sequence of the page."

## Findings and decision

1. A vertical tablist sets `aria-orientation="vertical"`; Up and Down move between tabs, and Left and Right are not used
   for it (APG).
2. Horizontal arrow keys are not captured in a horizontal tablist, so page scrolling is preserved (APG). The vertical
   list keeps the same rule for Left and Right.
3. Roles, `aria-selected`, `aria-controls` and the labeled tabpanel are the same as horizontal tabs (APG).
4. A tabpanel with no focusable first content takes `tabindex="0"` (APG).

## Conflict and choice

- A vertical list in a sidebar (common) versus a horizontal row: the orientation changes the keys. Choice:
  `aria-orientation="vertical"` with Up and Down arrows; activation follows the same rule as horizontal-tabs.md (manual
  by default).

## Comparable systems surveyed

- W3C APG Tabs (read in full, same page as horizontal-tabs.md).

## Gaps (named, not closed)

- The APG Tabs page is the only source; no other design system was searched for this child.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
