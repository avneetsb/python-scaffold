# Research: inline text links (link purpose from text and context, new-tab warning, safe external attributes)

Bead: scaffold-rx1.4.7.22 (catalog component Inline Text Links). Retrieved 2026-12-12: one full page read (W3C WCAG 2.2
Understanding 2.4.4 Link Purpose) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

W3C WCAG 2.2 Understanding 2.4.4 Link Purpose (In Context) (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html):

- "The purpose of each link can be determined from the link text alone or from the link text together with its
  programmatically determined link context."
- "Whenever possible, provide link text that identifies the purpose of the link without needing additional context."
- "This context will be most usable if it precedes the link."
- "It is useful for users that links with the same destination have a consistent text."
- "Conversely, it helps for links with different purposes and destinations to have link text that is different."

Search snippets (2026-12-12, not read in full):

- Calling All Minds 2.4.4, https://callingallminds.com/resources/wcag/2.4.4-link-purpose-in-context: "Links that open in
  a new tab should warn users, either through the link text or an icon with accessible text."
- Brickfield on opening links in a new window,
  https://brickfield.ie/2026/03/13/opening-links-in-a-new-window-accessibility-guidance/: the GDS guidance "If a link
  opens in a new tab, include the words 'opens in new tab' as part of the link text."
- Deque links checklist, https://dequeuniversity.com/checklists/web/links: "A link that opens in a new window or tab
  SHOULD indicate that it opens in a new window or tab."

## Findings and decision

1. Link text states the destination; context precedes the link (W3C 2.4.4).
2. A link that opens a new tab says so, in the text or an accessible icon label (Calling All Minds, Brickfield, Deque).
3. External links carry `rel="noopener noreferrer"` (catalog rule, consistent with the preset).
4. Identical destinations share identical link text (W3C 2.4.4).

## Conflict and choice

- A silent `target="_blank"` (the preset's current behavior when `external` is set) versus a visible "opens in new tab"
  cue: the guidance requires the cue. Choice: add the cue text (or accessible label) to external links; the current
  preset does not, and this is an open change.

## Comparable systems surveyed

- W3C Understanding 2.4.4 (read in full), Calling All Minds, Brickfield, Deque (snippets).

## Gaps (named, not closed)

- The preset does not add the new-tab cue; the change is recorded, not made.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
