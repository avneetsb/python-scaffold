# Research: top navigation bars (one nav landmark, aria-current page, no menu roles for site navigation, collapse)

Bead: scaffold-rx1.4.7.1 (catalog component Top Navigation Bars). Retrieved 2026-12-12: one browser search (five
results) and one full page read of the Chrome Modern Web Guidance navbar guide, within the K3 budget.

## Sources and quotes

Chrome for Developers, Responsive Site Navigation (read in full, 2026-12-12,
https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/navbar):

- "This guide describes site-navigation integration. It is navigation, not an application menu: links stay in the Tab
  order, with no focusgroup, role="menubar", role="menu", role="menuitem", aria-haspopup="menu", or arrow-key handling."
- use one `<nav>` landmark for narrow and wide layouts (paraphrase)
- "The collapsed layout is the default, so it is also what you get without script."
- "The nav remains the navigation landmark while the menu is closed."
- "Use aria-current="page" to identify the current page. ... Do not indicate the current page with color alone (WCAG
  1.4.1). Ensure the color of the visual indicator has a contrast of at least 3:1 with the background color."
- "There is no hard-coded breakpoint. Script collapses the navigation only when the inline row (brand, actions and every
  link) does not fit."
- Hover preview on wide layout: "Do not open it when the trigger receives keyboard focus; only Enter or Space toggles
  it."

Search snippets (2026-12-12): MDN navigation role,
https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/navigation_role ("Screen readers use
landmark roles to provide keyboard navigation to important sections of a page"); UX4G accessibility,
https://ux4g.gov.in/foundations/accessibility ("Current page indicated in navigation"); W3C APG menubar navigation
example, https://www.w3.org/WAI/ARIA/apg/patterns/menubar/examples/menubar-navigation/ ("aria-current="page"" identifies
the link to the current page).

## Findings and decision

1. One `nav` landmark for the whole bar in every layout (Chrome).
2. Links are ordinary links in the Tab order; no menu or menubar roles for site navigation (Chrome). The APG menubar is
   for application menus, not site navigation.
3. The current page is `aria-current="page"`, with a visible indicator that does not rely on color alone and has 3:1
   contrast (Chrome, WCAG 1.4.1, UX4G).
4. Collapse is by measurement, not a breakpoint; the collapsed layout is the default without script (Chrome).
5. A disclosure submenu uses a `button` with `aria-expanded` and `aria-controls`, not `details` and `summary` (Chrome).

## Conflict and choice

- A native popover collapse (Chrome) versus a plain disclosure list for narrow widths: the popover adds light-dismiss
  and top-layer behavior that the catalog preset does not need, and its support depends on polyfills. Choice: a plain
  nested list with a `button` disclosure for the narrow layout, and the same markup for wide; the popover is a later
  optional enhancement.

## Comparable systems surveyed (learned, not used)

- Chrome for Developers (read in full), MDN navigation role, UX4G (India), W3C APG menubar navigation example.

## Gaps (named, not closed)

- The measured inline-versus-collapsed switch and the popover polyfill are not shipped; they depend on script and
  browser support, verified later in the cross-engine pass (scaffold-rx1.2.16).
- Container-query responsiveness (R6) for the bar is deferred for this family, as agreed with the operator for
  scaffold-rx1.4.7 (named gap, tracked for a shared decision).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
