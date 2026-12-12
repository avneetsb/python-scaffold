# Research: skip-to-content links (first focusable link, visible on focus, focusable main target, never display none)

Bead: scaffold-rx1.4.7.24 (catalog component Skip-to-content Links). Retrieved 2026-12-12: the Deque University axe
skip-link rule, read in full earlier this session (2026-12-12, https://dequeuniversity.com/rules/axe/4.7/skip-link). No
new fetch was needed. The Level Access, W3C 2.4.1 and Chrome guideline snippets are shared with anchor-links.md.

## Sources and quotes

Deque University axe rule (read in full, 2026-12-12, https://dequeuniversity.com/rules/axe/4.7/skip-link):

- "Ensure that all skip links in the webpage have a focusable target that allows users to skip the navigation."
- "Place the skip navigation link at the top of the page right after the opening body tag."
- "Use CSS to hide the link off screen until it receives keyboard focus to make it visible to all users."
- "Set display: none or visibility: invisible make the link inaccessible to everyone."
- "Make the 'skip navigation' link permanently visible" is also a best practice.
- "Unfortunately, WebKit based browsers such as Safari and Chrome have a bug that prevents same-page links from
  adequately working. Create a workaround for such browsers using Javascript."
- "The page must have a link at the top before the navigation that allows users to skip lengthy navigation and proceed
  to a page's main content."

## Findings and decision

1. The skip link is the first link on the page, before the navigation (Deque).
2. It is visible on focus (off-screen until focused) or permanently visible; never display none or visibility hidden
   (Deque).
3. Its target is focusable; a WebKit workaround moves focus to the target (Deque).
4. Additional skip links are optional for other repeated content (Deque).

## Conflict and choice

- Off-screen until focused (preset) versus permanently visible: both are accepted by Deque. Choice: keep off-screen
  until focused; the target focus workaround is an open change.

## Comparable systems surveyed

- Deque axe skip-link rule (read in full); Level Access, W3C 2.4.1, Chrome guidelines (snippets, shared with
  anchor-links.md).

## Gaps (named, not closed)

- The preset does not check that the target exists or move focus to it (open; shared with anchor-links.md).
- The WebKit workaround is a cross-engine check (scaffold-rx1.2.16).
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
