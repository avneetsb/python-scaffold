# Research: cascading dropdowns (parent clears child, disabled child with explanation, no change of context)

Bead: scaffold-rx1.4.6.2 (catalog component Cascading Dropdowns). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Dependency rules (learned, not used):

- webdevpuneet cascading select, https://webdevpuneet.com/ui-snippets/cascading-select/: "changing a parent must clear
  everything below it so nobody can submit an impossible combination".
- UX Patterns Guide dependent fields, https://uxpatternsguide.com/patterns/dependent-fields/: place the controlling
  field first, label both, and explain the dependency in helper text such as "Choose a category first"; when the parent
  changes, update "the dependent options ... helper text, stale-value status, loading state, and validation message
  together".
- Position Is Everything country-state-city, https://www.positioniseverything.net/country-state-city-dropdown-list/: the
  state list is populated "with only the states ... that belong to that country".

Disabled or blank child (learned, not used):

- UX Stack Exchange selection-dependent inputs, https://ux.stackexchange.com/questions/59985/selection-dependent-inputs:
  it is "okay to keep the drop down disabled, but ... the user should be conveyed" why.
- UX Stack Exchange conditional dropdowns,
  https://ux.stackexchange.com/questions/142285/how-to-handle-conditional-dropdown-lists: disable the second list until
  the first is chosen, unless a default is right for most users.

Change of context and ARIA (learned, not used):

- W3C SCR19, https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR19.html: an `onchange` on a select must not
  cause a change of context (WCAG 3.2.2).
- Stack Overflow nested dropdowns,
  https://stackoverflow.com/questions/11350634/how-do-i-create-fully-accessible-nested-dropdown-lists-using-wai-aria:
  `aria-controls` on the parent select relates the two.
- WebAIM list archive, https://webaim.org/discussion/mail_thread?thread=5421: "I don't think you need any ARIA markup
  for this" when native selects are understood by screen reader users.
- MDN ARIA live regions, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions: a polite
  status region announces content updates.

## Findings and decision

1. Child cleared when the parent changes, so no impossible pair can be submitted (webdevpuneet).
2. The child is disabled until the parent is chosen, with helper text that names the dependency (UX Patterns, UX SE).
3. A parent change updates the child options, helper text, and any validation message together (UX Patterns).
4. Options load without a page submit (SCR19, 3.2.2); no form submit on change.
5. A polite status line announces when child options are loaded (MDN).

## Conflict and choice

- ARIA wiring with `aria-controls` (Stack Overflow) versus plain native selects with no extra ARIA (WebAIM): the
  research leans to native selects. Choice: native selects, the dependency in helper text, and a polite status for
  loaded options; `aria-controls` is kept only where it adds a relationship.

## Comparable systems surveyed (learned, not used)

- UX Patterns Guide, webdevpuneet, Position Is Everything, UX Stack Exchange (two threads), W3C SCR19, Stack Overflow,
  WebAIM, MDN.

## Gaps (named, not closed)

- Asynchronous loading of child options (network latency and failure) is out of scope for the preset, which takes a
  local map.
- Announcement wording is verified in the cross-engine pass (scaffold-rx1.2.16), not here.
