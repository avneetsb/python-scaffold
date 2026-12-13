# Research: scrollable tabs (a tab row that scrolls sideways when the tabs do not fit)

Bead: scaffold-rx1.4.7.13 (catalog component Scrollable tabs). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Carbon Design System tabs (https://carbondesignsystem.com/components/tabs/usage/):

- "Line and tab labels do not need truncation since these types of tabs allow for horizontal scrolling."

WAI-ARIA APG tabs pattern (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):

- "Left Arrow : moves focus to the previous tab."
- "Right Arrow : Moves focus to the next tab."
- "If the tab list is horizontal, it does not listen for Down Arrow or Up Arrow so those keys can provide their normal browser scrolling functions"

MDN scroll-snap-type (https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-snap-type): the reference page for the
scroll snapping that the tab row uses; its text was fetched and read for the property only.

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. Scrolling is a presentation of the horizontal tabs, not a second widget. The selection logic, keys and ARIA are those
   of `HorizontalTabs`, which is tested; this component only changes how the tab row overflows.
2. When the tabs do not fit, the row scrolls sideways. Tabs do not wrap or truncate. Carbon's guidance is that tab labels
   "do not need truncation since these types of tabs allow for horizontal scrolling".
3. When a tab is selected it is scrolled into view (`scrollIntoView` with nearest alignment), so the reader sees the
   selected tab after a keyboard move.
4. Left and Right keys move the selection; Up and Down are not captured, so the page keeps its vertical scroll.
5. Each tab is at least 44 by 44 CSS pixels.

## Responsive behaviour

Root is an inline-size container named `stabs`. Below md the tab row scrolls sideways with snap points at each tab. From
md the row wraps onto a second line when the tabs fit the wider container, so a horizontal scroll is needed only when the
container is narrow.

## Dark-theme token mapping

Tabs use the same tokens as horizontal tabs (`--ds-text`, `--ds-text-muted`, brand-600 focus ring). The scroll region has
no background of its own. Brand and semantic hues stay constant across themes. Contrast per token pair in dark theme is
not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the narrow layout
(scrolling row) applies, which is the safe default. `scroll-snap-type` is a progressive enhancement: where it is not
applied the row still scrolls. Chrome, Safari and Firefox were not run in a browser in this session.

## Comparable systems surveyed

- Carbon Design System tabs (https://carbondesignsystem.com/components/tabs/usage/): learned, not used.
- Radix Primitives tabs (https://www.radix-ui.com/primitives/docs/components/tabs): learned, not used.
- GOV.UK Design System tabs (https://design-system.service.gov.uk/components/tabs/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Wrap the horizontal tabs rather than rebuild them. A second tab implementation would duplicate the keyboard contract
that is already tested. Carbon's overflow guidance supports the sideways scroll over truncation.

## Gaps (named, not closed)

- Scroll buttons (the arrow controls Carbon shows at the ends of an overflowing row) are not implemented; the scroll is
  native and touch and trackpad users scroll the row directly.
- Fade edges that show more tabs are off the visible row are not drawn.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
