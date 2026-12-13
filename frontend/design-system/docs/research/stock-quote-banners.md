# Research: stock quote banners (one symbol, its price and its change)

Bead: scaffold-rx1.4.19.2 (catalog component Stock quote banners). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual
  element."
- W3C WCAG 2.2, Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): "status messages can
  be programmatically determined through role or properties such that they can be presented to the user by assistive
  technologies without receiving focus".
- MDN, ARIA status role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role): "The
  status role defines a live region containing advisory information for the user that is not important enough to be an
  alert."
- MDN, Intl.NumberFormat (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat):
  "The Intl.NumberFormat object enables language-sensitive number formatting."

## Systems surveyed (learned, not used)

- Carbon Design System, notification (https://carbondesignsystem.com/components/notification/usage/): "Inline notifications
  appear near their related items."
- Primer, banner (https://primer.style/product/components/banner/): "Banner is used to highlight important information."
- Polaris, Shopify (https://polaris.shopify.com/components/tables/table): "All app surfaces use Polaris, Shopify's unified
  UI framework built on web components, to deliver a consistent experience across the platform."

No code is copied from any surveyed system.

## Findings and decision

1. One symbol, one line: the symbol, the price in the currency, an arrow shape (hidden from assistive technology), the
   change as a signed amount, and the change as a signed percentage. The sign carries the direction in text, so colour is
   not the only signal (WCAG 1.4.1).
2. The change is computed from the price and the previous close (`quoteChange`); it is not typed in. When the previous
   close is zero or missing, the banner says "No previous close, so no change is shown." instead of showing 0%.
3. The quote line is the status element (role status), as in the existing tests. A static banner announces its content
   once. A streaming price should not announce every tick; that is a throttled update for the streaming kernel, not this
   preset.
4. Money display is Intl through the number kernel. The quote grid is two decimals (`quoteMoney`).

## States

Default draws the quote line and the previous-close line inside the region named "<symbol> quote". Loading is a status
region reading "Loading <symbol> quote…". Error is an alert region with the message given. Empty does not apply: a banner
is for one symbol. Disabled does not apply: the banner has no control. Invalid: a missing previous close, as above.

## Keyboard and ARIA

Read-only; no keyboard contract. The region is named "<symbol> quote" and the quote line has role status.

## Responsive behaviour

The root is an inline-size container named "stock-quote-banners". From the md breakpoint (640px) the symbol is set at
text-lg. Below it, the text is the base size. The banner follows its container width.

## Dark-theme token mapping

Text uses --ds-text and the surface uses --ds-surface through DsSurface; the previous-close line uses the muted text
token. No semantic hue is used for the change, so both themes need no override. Light and dark stories cover both.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Support: Chrome
  106 to 158, Safari 16.0 to 27.1, Firefox 110 to 161. Below those versions the base size applies.
- Intl.NumberFormat is available in all three engines (MDN, quoted above).
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- The preset is static. Flash-on-change and coalesced updates belong to the streaming kernel and are not wired here.
- Prices are supplied in major units as numbers; exact tick and minor-unit handling needs the instrument model.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 4 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
