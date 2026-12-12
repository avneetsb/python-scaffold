# Research: pagination (navigation landmark, named controls, aria-current page, disabled ends, ellipsis, announced page change)

Bead: scaffold-rx1.4.7.16 (catalog component Pagination). Retrieved 2026-12-12: one full page read (accessibility.build,
Accessible Pagination: A Complete Guide) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

accessibility.build, Accessible Pagination (read in full, 2026-12-12,
https://accessibility.build/guides/accessible-pagination):

- "Pagination is navigation, not a widget ... There is no role="pagination"."
- "Wrap the controls in a `<nav>` with an accessible name. Put the controls in a list. Make each page a link with a
  descriptive name. Mark the current page with aria-current="page"."
- "The signature pagination bug is the bare number. A control whose only text is 3 is announced as '3, link'."
- "aria-disabled="true" tells assistive technology that a control is unavailable, but it does not stop the control from
  being activated ... you must also prevent the action in your own handler."
- "Use a button when the results change in place ... you owe the live-region announcement."
- "The ellipsis is decoration ... hide it with aria-hidden="true". ... Always keep the first page, the last page, the
  current page, and a small window of pages on either side of the current one as real controls."
- "A polite live region ... must be present before the update, not created at the moment of the change."
- "Load More ... move focus to the first new item ... The first new item needs tabindex="-1" so it can receive
  programmatic focus."

Search snippets (2026-12-12, not read in full):

- Compound pagination,
  https://compound.thephoenixgroup.com/latest/components/components/pagination/accessibility-O90JzSNV-O90JzSNV:
  "Announce page changes. Use aria-current="page" to indicate the current page."
- CMS design system pagination, https://design.cms.gov/components/pagination/: "Screen readers must announce pagination
  links in the correct visual and numerical order."
- Primer pagination accessibility, https://primer.style/product/components/pagination/accessibility/: "The Pagination
  controls must have a visible focus style."

## Findings and decision

1. A `nav` landmark with an accessible name, containing a list of controls (accessibility.build).
2. Links for pages with their own URL; buttons when results change in place, with a live region (accessibility.build,
   Compound).
3. Every control has a name that states its action; a bare number is not enough (accessibility.build).
4. Exactly one control carries `aria-current="page"` (accessibility.build, Compound).
5. Disabled ends use a native disabled button, or aria-disabled with the action prevented in code (accessibility.build).
6. The ellipsis is `aria-hidden`; the first, last, current and neighboring pages stay reachable (accessibility.build).
7. Page changes are announced through a live region present before the change (accessibility.build).

## Conflict and choice

- Links (URL per page) versus buttons (in-place results): the page model decides. Choice: buttons for in-place catalog
  results with a live region; links where the caller supplies page URLs.

## Comparable systems surveyed

- accessibility.build (read in full), Compound, CMS design system, Primer (snippets).

## Gaps (named, not closed)

- Load More and infinite scroll are described in the guide but not shipped here.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
