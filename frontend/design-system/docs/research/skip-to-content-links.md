# Research: skip to content links (a link, first in the tab order, that moves keyboard users past repeated navigation)

Bead: scaffold-rx1.4.7.24 (catalog component Skip-to-content links). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

GOV.UK Design System skip link (https://design-system.service.gov.uk/components/skip-link/):

- "Use the skip link component to help keyboard-only users skip to the main content on a page."
- "Added JavaScript that moves focus to the skip link’s target to improve the consistency of screen reader behaviour."

WCAG 2.2 Bypass Blocks (https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html):

- "A mechanism is available to bypass blocks of content that are repeated on multiple web pages ."

WAI-ARIA APG landmark regions (https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/):

- "Screen readers exploit landmark roles to provide keyboard navigation to important sections of a page."

WCAG 2.2 Focus Visible (https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html):

- "Ensure each item receiving focus has a visible indicator."

## Findings and decision

1. The skip link is the first focusable element. It is hidden until it receives focus, then shows at the top of the page, so
   sighted keyboard users see it when they need it.
2. It links to the main content by `href="#id"`. When it is activated the component also moves focus to the target, the
   behaviour GOV.UK added so that screen readers start reading at the target.
3. A target that cannot take focus gets `tabindex="-1"` when the jump focuses it, so focus can land on it. The attribute is
   left in place; no other attribute of the target is changed.
4. When focused the link is at least 44 by 44 CSS pixels and has a visible focus ring, as WCAG focus visible asks.
5. An empty target id renders nothing, because a link with no destination would be a dead control.

## Keyboard contract

- Tab from the top of the page reaches the link first. Enter activates it and focus moves to the main content.

## Responsive behaviour

Root is an inline-size container named `skiplink`. The link is hidden until focused at every width. From md the focused link
has 24px inline padding instead of 16px; where it sits on the page is the caller's layout.

## Dark-theme token mapping

The focused link uses `--ds-surface` for its background, `--ds-text` for its label and a brand-600 focus ring. Brand and
semantic hues stay constant across themes. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the focused link keeps
its base placement. Chrome, Safari and Firefox were not run in a browser in this session.

## Comparable systems surveyed

- GOV.UK Design System skip link (https://design-system.service.gov.uk/components/skip-link/): learned, not used.
- GOV.UK Design System back link (https://design-system.service.gov.uk/components/back-link/): learned, not used.
- Carbon Design System link (https://carbondesignsystem.com/components/link/usage/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

A visible-on-focus link with focus moved to the target, over a skip link that only jumps. GOV.UK's change record names the
focus move as the fix for inconsistent screen-reader behaviour.

## Gaps (named, not closed)

- The component does not add a landmark to the target; the page provides `main`.
- The focus move assumes the target exists in the page; a missing target is not reported.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
