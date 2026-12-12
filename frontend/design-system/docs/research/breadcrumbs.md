# Research: breadcrumbs (nav landmark labeled Breadcrumb, ordered list, separators hidden from assistive technology, aria-current on the last item)

Bead: scaffold-rx1.4.7.15 (catalog component Breadcrumbs). Retrieved 2026-12-12: one full page read (W3C APG Breadcrumb
example) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

W3C APG Breadcrumb example (read in full, 2026-12-12,
https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/examples/breadcrumb/):

- "The set of links is structured using an ordered list."
- "A nav element labeled Breadcrumb identifies the structure as a breadcrumb trail and makes it a navigation landmark so
  that it is easy to locate."
- "To prevent screen reader announcement of the visual separators between links, they are added via CSS."
- "No keyboard interaction needed." (links are ordinary Tab stops)

Search snippets (2026-12-12, not read in full):

- USWDS breadcrumb, https://designsystem.digital.gov/components/breadcrumb/: "Use the nav element. This allows assistive
  technology to present the breadcrumbs in context as a navigational element on the page."
- Accessibility.build breadcrumbs, https://accessibility.build/guides/accessible-breadcrumbs: the guide covers "marking
  the current page with aria-current, hiding the separators from assistive technology".
- A11y examples breadcrumbs, https://a11y-examples.com/examples/breadcrumbs/: "aria-current="page" on the final item."

## Findings and decision

1. A `nav` landmark labeled "Breadcrumb" containing an ordered list of links (APG, USWDS).
2. Separators are visual only (CSS), hidden from assistive technology (APG, accessibility.build).
3. The final item marks the current page with `aria-current="page"` and is not a link to itself (accessibility.build,
   a11y-examples).
4. No keyboard interaction beyond ordinary links (APG).

## Conflict and choice

- Separators as text characters (simple) versus CSS separators (APG): CSS separators keep the trail clean for screen
  readers. Choice: CSS separators, aria-hidden if drawn as text.

## Comparable systems surveyed

- W3C APG Breadcrumb example (read in full), USWDS, accessibility.build, a11y-examples (snippets).

## Gaps (named, not closed)

- Truncation of long trails is not covered by the sources read; the rule is recorded as a gap, not claimed.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
