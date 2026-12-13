# Research: financial tickers (a row of quotes, each with its change)

Bead: scaffold-rx1.4.19.1 (catalog component Financial tickers). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C WCAG 2.2, Pause, Stop, Hide (https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html): "For any moving,
  blinking or scrolling information that (1) starts automatically, (2) lasts more than five seconds, and (3) is presented
  in parallel with other content, there is a mechanism for the user to pause, stop, or hide it".
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual
  element."
- MDN, marquee element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/marquee): "The HTML <marquee>
  element is deprecated and its use is strongly discouraged."
- MDN, ARIA live regions (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live):
  "When an update to the page occurs, the empty element with that aria-live attribute should be updated with a brief
  announcement".
- MDN, ARIA status role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role):
  "The status role defines a live region containing advisory information for the user that is not important enough to be
  an alert."

## Systems surveyed (learned, not used)

- Carbon Design System, notification (https://carbondesignsystem.com/components/notification/usage/): "Inline notifications
  appear near their related items."
- Primer, banner (https://primer.style/product/components/banner/): "Banner is used to highlight important information."
- Polaris, Shopify (https://polaris.shopify.com/components/tables/table): "All app surfaces use Polaris, Shopify's unified
  UI framework built on web components, to deliver a consistent experience across the platform."

No code is copied from any surveyed system.

## Findings and decision

1. The preset renders a static row of quotes. It does not scroll or move, so WCAG 2.2.2 (pause, stop, hide) is not
   triggered. A scrolling ticker would need a pause control of at least 44 by 44 pixels and reduced-motion handling; it is
   not built here (see Gaps).
2. The direction of each change is written as a sign and a percentage ("+2%", "-10%"). A shape (▲ ▼) marks the direction
   and is hidden from assistive technology, so colour is not the only signal (WCAG 1.4.1).
3. Money display uses Intl through the number kernel, on the two-decimal quote grid (`quoteMoney`). The change is a display
   value; it is computed by `quoteChange` in `src/finance/quote.ts`, which this preset imports directly. It no longer
   imports the stock-quote preset (decision D2: no preset imports another preset).
4. The marquee element is not used (deprecated, per MDN).
5. The strip is not a live region. Updates from a feed would need the streaming kernel and a throttled announcement; a
   static render announces nothing. Loading and error use role status and role alert, as the timelines record does.

## States

Default draws the quotes in a list inside the titled region named by the label. Empty says "No quotes available." Loading
is a status region reading "Loading quotes…". Error is an alert region with the message given. Disabled does not apply:
the strip has no control. Invalid applies per quote: a previous close that is missing or zero shows "(no previous close)"
instead of a change.

## Keyboard and ARIA

Read-only; there is no interactive control, so no keyboard contract applies. The region is named by the label; the quotes
are list items.

## Responsive behaviour

The root is an inline-size container named "financial-tickers". From the md breakpoint (640px) the gap between quotes
grows from space-2 to space-3. The strip wraps; it follows its container width, not the viewport.

## Dark-theme token mapping

Surfaces and text use the shared tokens (--ds-surface, --ds-text, --ds-text-muted through DsSurface). The direction marker
uses the text colour, not a brand or semantic hue, so nothing needs a per-theme override. Both themes are covered by the
light and dark stories.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Support: Chrome
  106 to 158, Safari 16.0 to 27.1, Firefox 110 to 161. Below those versions the md gap does not apply and the base gap
  stays, so no quote is hidden.
- MDN, Intl.NumberFormat (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat):
  "The Intl.NumberFormat object enables language-sensitive number formatting." Available in all three engines.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- No scrolling or auto-moving ticker. If one is added, it needs a pause control and reduced-motion handling.
- No live updates: the streaming kernel's flash and coalescing are not wired to this preset.
- The quote grid is two decimals; instruments with other tick sizes need the instrument model.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 10 of 10 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
