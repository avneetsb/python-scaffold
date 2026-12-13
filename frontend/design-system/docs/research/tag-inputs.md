# Research: tag inputs (add on Enter or delimiter, labeled tag list, remove control, single tab stop, duplicates and max)

Bead: scaffold-rx1.4.6.6 (catalog component Tag Inputs). Retrieved 2026-12-12 with the browser search and two page
reads, within the K3 budget.

## Sources and quotes

Web Awesome tag input (read 2026-12-12, https://webawesome.com/docs/components/tag-input/):

- "Users add a tag by typing and pressing Enter or a delimiter, and each tag is submitted as its own form value."
- "Duplicate tags are ignored by default."; "Use the max-tags attribute to cap the number of tags."
- "The tags are exposed to assistive technology as a list, and each tag's remove button is labeled. A focused tag
  carries a hidden description explaining that Backspace or Delete removes it. Additions, removals, rejected duplicates,
  and clearing all tags are announced to screen readers."
- a label should always be provided, because without one the text box has no accessible name (paraphrase)
- tags are reachable with the arrow keys rather than Tab, so the control takes a single tab stop (paraphrase)
- "Tell people why a tag was rejected. Rejecting a tag produces no message of its own."

Carbon tag (read 2026-12-12, https://www.carbondesignsystem.com/building-blocks/core/components/tag/accessibility):

- Dismissible tags: "Pressing Enter or Space will dismiss the tag"; "Do not add an onClick functionality to the
  dismissible tag, and only reserve interactions for the close icon".
- "Do not nest buttons within the operational tag."

Browser search results (2026-12-12): accessible-components tag-input,
https://github.com/accessible-components/tag-input: "Use left and right arrow keys to navigate, enter or ..."; Web
Awesome tag input (above); we.inc tag input,
https://we.inc/components/inputs/tag-input-that-adds-on-enter-or-comma-and-removes-with-backspace: "Each chip has a real
remove button".

## Findings and decision

1. Add on Enter or a delimiter; the typed text becomes a tag, and text left in the box becomes a tag on blur (Web
   Awesome).
2. The tags are a labeled list; each tag's remove control has its own name (Web Awesome, Carbon close icon).
3. Backspace or Delete removes the focused tag, with a hidden description of that (Web Awesome).
4. Duplicates are ignored, and a rejected entry is explained in visible text, not silently dropped (Web Awesome).
5. A `max` tag count is enforced in code (Web Awesome).
6. Additions and removals are announced politely (Web Awesome).

## Conflict and choice

- Tab order: Carbon keeps each dismissible tag in the Tab sequence; Web Awesome uses arrow keys with a single tab stop.
  Choice: the single tab stop with arrow keys (Web Awesome), because a long run of tab stops is poor for keyboard users;
  the close control on each tag stays reachable by arrow keys and Enter.

## Comparable systems surveyed (learned, not used)

- Web Awesome tag input, Carbon Design System tag, accessible-components tag-input, we.inc tag input.

## Gaps (named, not closed)

- The announcement wording and the arrow-key model are verified in the cross-engine pass (scaffold-rx1.2.16), not here.
- The browser search was used after the Exa provider reached its rate limit; the four results are the source for
  accessible-components and we.inc, which were not read in full.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
