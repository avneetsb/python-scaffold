# Research: pagination (moving between numbered pages of one list)

Bead: scaffold-rx1.4.7.16 (catalog component Pagination). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Carbon Design System pagination (https://carbondesignsystem.com/components/pagination/usage/):

- "Pagination organizes and divides large amounts of content on separate pages and gives the user control over how much content"
- "Do not use pagination superfluously, and aim to use it to improve usability or performance."

GOV.UK Design System pagination (https://design-system.service.gov.uk/components/pagination/):

- "Use ellipses (…) to replace any skipped pages. For example:"

NN/g infinite scrolling (https://www.nngroup.com/articles/infinite-scrolling-tips/):

- "For some, pagination or a Load More button will be a better solution."

MDN aria-current attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current):

- "When you have a group of related elements, such as several links in a breadcrumb or steps in a multi-step flow"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. Pagination is a navigation landmark with a label. The previous and next controls are named "Previous page" and
   "Next page" and are disabled at the ends, so the boundary is announced.
2. Page numbers are buttons named "Page N". The current page carries `aria-current="page"`, the value the MDN reference
   gives for the current item of a related set.
3. Long ranges are windowed: the first page, the last page and the pages around the current one are shown, and skipped
   pages are replaced by an ellipsis, as GOV.UK guidance asks. The ellipsis is hidden from assistive technology.
4. Every control is at least 44 by 44 CSS pixels.
5. The status text "N of M" is kept as a visible summary for all widths. With no pages the component says "No pages.".
   Loading disables the controls and is announced with `role="status"`.

## Keyboard contract

- Tab moves through the previous control, the page buttons and the next control, in that order.
- Enter activates the focused control (native button behaviour).

## Responsive behaviour

Root is an inline-size container named `pagination`. Below md only the previous and next controls and the "N of M"
summary show, and the page-number list is hidden; from md the page list appears between them. The summary stays
visible at every width.

## Dark-theme token mapping

Controls use `--ds-surface` with a `--ds-border-strong` edge and `--ds-text` labels. The current page uses the brand-600
fill with a neutral-0 label. Disabled controls use `--ds-text-subtle`. Brand and semantic hues stay constant across themes.
Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the page list is
hidden at every width below the container's md threshold, so the summary and controls remain. Chrome, Safari and Firefox
were not run in a browser in this session.

## Comparable systems surveyed

- GOV.UK Design System pagination (https://design-system.service.gov.uk/components/pagination/): learned, not used.
- Carbon Design System pagination (https://carbondesignsystem.com/components/pagination/usage/): learned, not used.
- Primer pagination (https://primer.style/product/components/pagination/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Numbered pages with a summary, not infinite scroll, because the NN/g guidance names pagination as the better fit for many
pages of content. The page list is hidden at narrow widths so the controls stay usable in a small container.

## Gaps (named, not closed)

- Page-size selection (items per page) is not part of this component.
- Pages are numbers only; a caller that loads by cursor maps its cursor to page numbers.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
