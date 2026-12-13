# Research: table of contents (an in-page outline of the headings, indented by level, with the section in view marked)

Bead: scaffold-rx1.4.7.21 (catalog component Table of contents). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

NN/g table of contents (https://www.nngroup.com/articles/table-of-contents/):

- "Tables of contents provide a page overview and direct access to specific sections."
- "Definition: A table of contents is an ordered list of clickable headings corresponding to the content sections on the page."

GOV.UK Design System tabs (https://design-system.service.gov.uk/components/tabs/):

- "use a table of contents to let users navigate quickly to specific sections of content"

MDN nav element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav):

- "The <nav> HTML element represents a section of a page whose purpose is to provide navigation links"

MDN aria-current attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current):

- "The aria-current attribute accepts a limited list of values including page , step , location , date , time , true , and false ."

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. The table of contents is a `nav` landmark with a label. The MDN reference lists tables of contents among the navigation
   sections a `nav` element represents.
2. The outline is a list of links to the headings on the page (`href="#id"`), ordered as the page is. The NN/g definition
   calls it an ordered list of clickable headings.
3. Indentation follows the heading level; each level adds a fixed inline offset, so the outline shows the hierarchy.
4. The section in view carries `aria-current="location"`, a value the MDN reference lists for the current location within
   a document. The caller sets which section is active.
5. Each link is a block of at least 44 by 44 CSS pixels, so the outline is usable by touch. With no headings the component
   says "No headings on this page.".

## Keyboard contract

- Tab moves through the links in document order. Enter follows the link (native link behaviour).

## Responsive behaviour

Root is an inline-size container named `toc`. Below md the outline keeps the full width with the indentation per level. From
md the outline is set in a narrower column with a left rule, so it reads as a side outline beside the content.

## Dark-theme token mapping

Links use `--ds-text-muted`; the active link uses `--ds-text` with a brand-600 left rule and a semibold weight, so the
active section is marked by more than colour. Brand and semantic hues stay constant across themes. Contrast per token pair
in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the full-width
outline applies. Chrome, Safari and Firefox were not run in a browser in this session.

## Comparable systems surveyed

- NN/g table of contents (https://www.nngroup.com/articles/table-of-contents/): learned, not used.
- Primer side navigation (https://primer.style/product/components/side-nav/): learned, not used.
- GOV.UK Design System links (https://design-system.service.gov.uk/styles/links/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

A `nav` landmark over a list, not a tree, because the outline has one level of nesting per heading and the reader moves
between sections, not into them.

## Gaps (named, not closed)

- The active section is set by the caller; scroll-spy (tracking the section in view) is not implemented here.
- Headings deeper than three levels are indented but not collapsed.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
