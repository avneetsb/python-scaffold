# Research: bottom navigation bars (three to five top-level destinations fixed to the foot of a small screen)

Bead: scaffold-rx1.4.7.9 (catalog component Bottom navigation bars). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

NN/g basic patterns for mobile navigation (https://www.nngroup.com/articles/mobile-navigation-patterns/):

- "Mobile navigation must be discoverable, accessible, and take little screen space."

MDN nav element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav):

- "The <nav> HTML element represents a section of a page whose purpose is to provide navigation links"

MDN aria-current attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current):

- "When you have a group of related elements, such as several links in a breadcrumb or steps in a multi-step flow"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

WCAG 2.2 Focus Visible (https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html):

- "Ensure each item receiving focus has a visible indicator."

## Findings and decision

1. The bar is a `<nav>` landmark with a label, so it is found by landmark navigation like any other navigation.
2. The destinations are native buttons in document order. Tab moves between them; the APG keyboard model for a horizontal
   toolbar is not used, because a bottom bar is a set of links to pages, not a set of commands on one surface.
3. The active destination carries `aria-current="page"`, the value the MDN attribute reference gives for a current item in
   a group of related elements. `aria-pressed` is kept beside it because the existing tranche-4 navigation tests read that
   attribute; removing it would change a tested output contract without a decision.
4. Each destination is at least 44 by 44 CSS pixels, so the bar meets the enhanced target size on touch screens.
5. With no destinations the bar renders "No destinations." in place of the landmark. Loading and error states are
   announced with `role="status"` and `role="alert"`.

## Responsive behaviour

Root is an inline-size container named `bottomnav`. Below md the destinations are spread across the width (space around).
From md they group at the centre with a 16px gap, so the same component reads as a tab strip on a wide container.

## Dark-theme token mapping

The bar uses `--ds-surface` for its background and `--ds-text` for labels. The active destination uses the brand-600 hue
and a 2px focus ring in the same hue; brand and semantic hues stay constant across themes. Contrast per token pair in dark
theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the base layout
applies, which spreads the destinations across the width and hides nothing. Native buttons and nav are standard in all
three engines. Chrome, Safari and Firefox were not run in a browser in this session.

## Comparable systems surveyed

- Carbon Design System tabs (https://carbondesignsystem.com/components/tabs/usage/): learned, not used.
- Carbon Design System content switcher (https://carbondesignsystem.com/components/content-switcher/usage/): learned, not used.
- Radix Primitives navigation menu (https://www.radix-ui.com/primitives/docs/components/navigation-menu): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Native buttons inside a labelled `<nav>`, not a tablist. Bottom bars route between pages, and a tablist would hide page
content behind a panel the way tabs do. Selection state is `aria-current`, not `aria-selected`.

## Gaps (named, not closed)

- The bar is not fixed or sticky to the viewport here; the caller places it. Sticky positioning is a layout choice of the page.
- Badges on destinations (counts) are not implemented.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
