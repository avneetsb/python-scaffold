# Research: table of contents (navigation landmark with a unique label, in-page links, active section marked, heading levels shown by indentation)

Bead: scaffold-rx1.4.7.21 (catalog component Table of Contents). Retrieved 2026-12-12: one full page read (W3C WCAG 2.2
technique ARIA11, landmarks) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

W3C WCAG 2.2 Technique ARIA11, Using ARIA landmarks (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA11):

- "navigation: A region that contains a collection of navigational elements (usually links) for navigating the document
  or related documents."
- "There are cases when a particular landmark role could be used more than once on a page, such as on primary and
  secondary blocks of navigation. In these cases, identical roles should be named using a valid technique for labeling
  regions."
- "Landmarks should supplement native semantic markup such as HTML headings, lists and other structural markup."
- Expected results: "a navigation role has been used to mark up a section with navigation links."

Search snippets (2026-12-12, not read in full):

- MDN navigation role, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/navigation_role:
  "The navigation role is a landmark role. Landmark roles provide a way to identify the organization and structure of a
  web page."
- DubBot landmarks, https://dubbot.com/dubblog/2026/landmarks-your-web-pages-table-of-contents.html: landmarks as a
  page's table of contents (metaphor only).
- Chrome accessibility guidelines,
  https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/accessibility: "Actionable coding
  guidelines for building accessible web applications, covering semantic HTML, focus management, forms, media, and
  testing."

## Findings and decision

1. A table of contents is a navigation landmark (ARIA11): `nav` with a label that names it.
2. When more than one navigation landmark exists on a page, each has a unique label (ARIA11).
3. Entries are links to in-page anchors; the list is a semantic list supporting the landmark (ARIA11, Chrome
   guidelines).
4. The active section is marked with `aria-current` (the catalog choice; the value "location" is not quoted from a
   fetched source and is flagged in the gaps).

## Conflict and choice

- Heading indentation by padding (the preset) versus nested lists (semantic hierarchy): ARIA11 says landmarks supplement
  native structure; the nested list is the semantic form. Choice: keep the flat list with indentation for the catalog as
  a visual cue, and record the nested-list option as the semantic upgrade; this conflict is open.

## Comparable systems surveyed

- W3C WCAG 2.2 ARIA11 (read in full), MDN navigation role, DubBot, Chrome accessibility guidelines (snippets).

## Gaps (named, not closed)

- `aria-current="location"` is the preset's choice; the source that supports it has not been fetched, so it is not
  claimed.
- Heading-level semantics (flat list with padding) conflict with the native structure rule; open.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
