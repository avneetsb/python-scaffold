# Research: hamburger menus (one compact button that shows and hides a list of links)

Bead: scaffold-rx1.4.7.10 (catalog component Hamburger menus). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG disclosure pattern (https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/):

- "A disclosure is a widget that enables content to be either collapsed (hidden) or expanded (visible)."
- "Enter : activates the disclosure control and toggles the visibility of the disclosure content."

NN/g hamburger menus study (https://www.nngroup.com/articles/hamburger-menus/):

- "Hidden navigation is less discoverable than visible or partially visible navigation."
- "When navigation is hidden, users are less likely to use navigation."

MDN aria-expanded attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded):

- "The aria-expanded attribute is set on an element to indicate if a control is expanded or collapsed"

MDN aria-controls attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-controls):

- "The global aria-controls property identifies the element (or elements) whose contents or presence are controlled"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. The pattern is a disclosure, not a menu. The button toggles a list of links and sets `aria-expanded`; the list is
   referenced by `aria-controls`. The APG menu-button pattern (arrow-key menu) is for application menus with menu roles,
   which a site's link list is not.
2. The NN/g study reports that hidden navigation is less used. The component therefore states the hidden links plainly
   and reports the open state through `onToggle`, so a caller can show a visible alternative on wide screens.
3. The button has the accessible name "Menu" and is at least 44 by 44 CSS pixels.
4. Enter and Space toggle the disclosure (native button). Escape closes an open list and returns focus to the button.
   Selecting a link closes the list.
5. Open with no links the list says "No links to show.". Loading and error are announced with `role="status"` and
   `role="alert"`.

## Keyboard contract (APG disclosure)

- Enter or Space on the button toggles the list.
- Escape closes an open list and moves focus back to the button.
- Tab moves through the links when the list is open; a closed list is not in the tab order because it is not rendered.

## Responsive behaviour

Root is an inline-size container named `hamburger`. From md the link rows get more block padding and the button more
inline padding. The button stays the only control in the closed state at every width.

## Dark-theme token mapping

The button and links use `--ds-text`; the list surface uses `--ds-surface` with a `--ds-border` edge. Brand and semantic
hues stay constant across themes. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the base padding
applies. `aria-expanded` and `aria-controls` are supported in all three engines. Chrome, Safari and Firefox were not run in
a browser in this session.

## Comparable systems surveyed

- Primer action menu (https://primer.style/product/components/action-menu/): learned, not used.
- Radix Primitives navigation menu (https://www.radix-ui.com/primitives/docs/components/navigation-menu): learned, not used.
- NN/g basic patterns for mobile navigation (https://www.nngroup.com/articles/mobile-navigation-patterns/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Disclosure rather than menu. A hamburger opens site navigation, which is a set of links to pages. Menu roles would
change the keyboard model to arrow keys and hide the links from the navigation landmark.

## Gaps (named, not closed)

- The hamburger is not placed in a landmark header by this component; the caller provides the page header.
- Nested (second-level) menus are not implemented.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
