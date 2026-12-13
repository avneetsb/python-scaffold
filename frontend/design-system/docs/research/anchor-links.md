# Research: anchor links (in-page links to sections, with the section in view marked and the target kept below a sticky header)

Bead: scaffold-rx1.4.7.23 (catalog component Anchor links). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

MDN scroll-margin-top (https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top):

- "The scroll-margin-top property defines the top margin of the scroll snap area that is used for snapping this box to the snapport ."

MDN scroll-padding (https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-padding):

- "The scroll-padding CSS shorthand property sets scroll padding on all sides of an element at once."

MDN a element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a):

- "The <a> HTML element (or anchor element), with its href attribute , creates a hyperlink to web pages, files, email addresses"

MDN aria-current attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current):

- "The aria-current attribute accepts a limited list of values including page , step , location , date , time , true , and false ."

WCAG 2.2 Link Purpose (In Context) (https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html):

- "The purpose of each link can be determined from the link text alone or from the link text together with its"

## Findings and decision

1. Each link is an `a` element with `href="#id"`, so the browser moves to the section and the link is a link to assistive
   technology.
2. A section heading that sits under a fixed header is hidden by that header after the jump. The component sets
   `scroll-margin-top` on each target section, so the target lands below the header. The property is the one the MDN
   reference describes for the snap area offset.
3. The section in view carries `aria-current="location"`, a value the MDN reference lists. The caller decides which section
   is active.
4. Only ids made of letters, digits, hyphens and underscores receive the offset rule, so an id from the caller cannot break
   out of the style rule.
5. With no links the component says "No sections on this page.". Each link is a block of at least 44 by 44 CSS pixels.

## Keyboard contract

- Tab moves through the links in order. Enter follows the link and moves focus to the section (native link behaviour).

## Responsive behaviour

Root is an inline-size container named `anchorlinks`. Below md the links stack as a column; from md they sit in a row with
wrapping, so a wide container shows the sections across one line.

## Dark-theme token mapping

Links use `--ds-text-muted`; the active link uses `--ds-text` with a brand-600 underline and a semibold weight. Brand and
semantic hues stay constant across themes. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). `scroll-margin-top` is a progressive
enhancement: where it is not applied the target sits at the top of the viewport, as before. Chrome, Safari and Firefox were
not run in a browser in this session.

## Comparable systems surveyed

- NN/g table of contents (https://www.nngroup.com/articles/table-of-contents/): learned, not used.
- Primer side navigation (https://primer.style/product/components/side-nav/): learned, not used.
- GOV.UK Design System links (https://design-system.service.gov.uk/styles/links/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

A `nav` list of anchors with `scroll-margin-top` on the targets, instead of a scroll handler. The offset is declarative
and needs no JavaScript, so the jump stays correct when the page is not scripted.

## Gaps (named, not closed)

- The offset is the space-8 token (4rem) for every safe section id; a page with a taller header overrides
  `--ds-space-8` or adds its own scroll-margin rule.
- Scroll-spy (choosing the active section from scroll position) is the caller's job.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
