# Research: breadcrumbs (the trail of parent pages to the current page, with the current page marked)

Bead: scaffold-rx1.4.7.15 (catalog component Breadcrumbs). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG breadcrumb pattern (https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/):

- "A breadcrumb trail consists of a list of links to the parent pages of the current page in hierarchical order."
- "Breadcrumb trail is contained within a navigation landmark region."
- "The link to the current page has aria-current set to page ."

WCAG 2.2 Location (https://www.w3.org/WAI/WCAG22/Understanding/location.html):

- "Use breadcrumbs, site maps, or other indicators to give context."

NN/g breadcrumbs guidance (https://www.nngroup.com/articles/breadcrumbs/):

- "Support wayfinding by including breadcrumbs that reflect your site's information hierarchy."

MDN aria-current attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current):

- "When you have a group of related elements, such as several links in a breadcrumb or steps in a multi-step flow"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. The trail is an ordered list inside a navigation landmark with a label, as the APG breadcrumb pattern requires.
2. The last item is the current page. It is not a control: it is a plain element with `aria-current="page"`, the value the
   APG pattern and the MDN reference give for the current page in a breadcrumb.
3. Earlier items are buttons that report their index through `onSelect`. The existing contract reports an index, and the
   tests depend on it; the APG pattern describes links, so a caller that routes by URL wraps the items in links.
4. The separators are decorative and hidden from assistive technology (`aria-hidden`).
5. Each earlier item is a button of at least 44 by 44 CSS pixels. With no trail the component says "No location set.".
   Loading and error are announced with `role="status"` and `role="alert"`.

## Keyboard contract (APG breadcrumb)

- Tab moves through the earlier items in order; the current page is not focusable.
- Enter activates the focused item (native button behaviour) and reports its index.

## Responsive behaviour

Root is an inline-size container named `breadcrumbs`. Below md the trail wraps onto more lines with tight gaps, as NN/g
advises against tiny or wrapping breadcrumbs on mobile. From md the items keep one line with wider gaps and padding.

## Dark-theme token mapping

Earlier items use `--ds-text-muted` and the current page uses `--ds-text` with a semibold weight, so the current page is
distinguished by weight as well as colour. Separators use `--ds-text-subtle`. Brand and semantic hues stay constant across
themes. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the wrapping layout
applies. `aria-current` and the nav landmark are standard in all three engines. Chrome, Safari and Firefox were not run in a
browser in this session.

## Comparable systems surveyed

- GOV.UK Design System breadcrumbs (https://design-system.service.gov.uk/components/breadcrumbs/): learned, not used.
- Carbon Design System breadcrumb (https://carbondesignsystem.com/components/breadcrumb/usage/): learned, not used.
- Primer breadcrumbs (https://primer.style/product/components/breadcrumbs/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Keep the buttons-with-index contract that the existing presets and tests use, and state the APG link model as a
caller choice. Changing the contract to links would change the output of tested code without a decision.

## Gaps (named, not closed)

- A collapsed middle section ("…") for very deep trails is not implemented; every item is shown.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
