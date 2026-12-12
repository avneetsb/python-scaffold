# Research: anchor links (in-page links to focusable targets, current location on the active link, nav landmark)

Bead: scaffold-rx1.4.7.23 (catalog component Anchor Links). Retrieved 2026-12-12: one full page read (Deque University
axe rule, skip-link target should exist and be focusable) and one browser search (five results, snippets only), within
the K3 budget.

## Sources and quotes

Deque University axe rule, skip-link target (read in full, 2026-12-12,
https://dequeuniversity.com/rules/axe/4.7/skip-link):

- "Ensure that all skip links in the webpage have a focusable target that allows users to skip the navigation."
- "Unfortunately, WebKit based browsers such as Safari and Chrome have a bug that prevents same-page links from
  adequately working. Create a workaround for such browsers using Javascript."
- "Use CSS to hide the link off screen until it receives keyboard focus ... Set display: none or visibility: invisible
  make the link inaccessible to everyone."

Search snippets (2026-12-12, not read in full):

- Level Access skip links, https://www.levelaccess.com/blog/skip-links-how-to-add-style-and-test-them-for-wcag-2-4-1/:
  "A skip link lets keyboard users jump past repeated navigation to your main content."
- W3C Understanding 2.4.1 Bypass Blocks, https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html: a skip link may
  be unnecessary where navigation is at the bottom of the page.
- Chrome accessibility guidelines,
  https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/accessibility: "Provide skip links prior to
  repeated content like site headers with navigation or long/infinite lists."

## Findings and decision

1. An in-page link must point to a target that exists and is focusable (Deque).
2. Same-page link targets need a script workaround in WebKit-based browsers (Deque); this is a cross-engine check for
   scaffold-rx1.2.16.
3. Links are visible or revealed on focus; they are never hidden with display none or visibility hidden (Deque).
4. Skip links are for repeated content (Level Access, Chrome guidelines).

## Conflict and choice

- Hash links that rely on the browser to focus the target (simple) versus explicit focus management (Deque workaround):
  the explicit focus is required for WebKit. Choice: the catalog keeps the hash link and records that a focus workaround
  is needed; this is an open change.

## Comparable systems surveyed

- Deque axe skip-link rule (read in full), Level Access, W3C Understanding 2.4.1, Chrome accessibility guidelines
  (snippets).

## Gaps (named, not closed)

- The preset does not verify the target exists or move focus to it; both are open.
- The aria-current "location" value is a catalog choice, not quoted from a fetched source.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
