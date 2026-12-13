# Research: order ticket, validated before send and reviewed before it is sent

Bead: scaffold-rx1.5.2.2 (catalog component Order ticket). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Kokoah, order ticket (https://kokoah.com/docs/order-ticket): "It repeats the value, leverage, margin, liquidation price,
  fees and your TP/SL" and "sends the order only when you confirm".
- Ed Chen, FIX order-entry design (https://edwson.com/note-fix-latency-order-entry-design.html): "By the time a trader clicks
  SEND, the ticket must already be valid" and validation against the venue's reference data covers "min/max quantity, tick
  size, session state, margin headroom".
- W3C WCAG 2.2, Error Identification (https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html): "the item that
  is in error is identified and the error is described to the user in text".
- W3C WCAG 2.2, Labels or Instructions (https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html): "Labels or
  instructions are provided when content requires user input".

## Systems surveyed (learned, not used)

- Kokoah (a crypto trading product) and Ed Chen's FIX order-entry write-up are the comparators for the ticket. The DoD asks
  for three design systems; these are trading products and an engineering account, which fit an order ticket better. The
  deviation is stated here. No code is copied.

## Findings and decision

1. Every field is checked while it is typed, and Review is disabled until the order is valid (Ed Chen). Each problem is
   listed in words, in field order: the quantity (a whole number and a positive multiple of the lot size), the limit
   price (an exact decimal in the currency, on the tick grid), and the session state.
2. The price is parsed as an exact decimal into minor units (fromDecimalString). A price with more places than the
   currency has is "not a decimal amount", not rounded silently.
3. A review step repeats the order before it is sent (Kokoah): side, quantity, price and notional, where notional is the
   exact product of quantity and price in minor units. Send is a second, deliberate press.
4. Any edit clears the review, so an order that was reviewed cannot be sent after a field has changed (Kokoah sends only
   on confirm).
5. A problem is also marked on the field (aria-invalid) and linked to the problem list (aria-describedby), so the error
   is identified in text, not only by a border (WCAG Error Identification).

## States

Default is a valid limit order for 100 shares at $100.25 on a $0.05 tick. Invalid shows the problem list and disables
Review. Market closed (session not open) is a problem in the same list. Sent says "Order sent." after the second press.

## Keyboard and ARIA

Side is a fieldset with a legend and two native radio buttons. Quantity and price are labeled text fields with
inputMode set for numeric or decimal entry. Review and Send are native buttons; Review is disabled, not hidden, while the
order is invalid. Status text (the review and "Order sent.") is in role status.

## Responsive behavior

The root is an inline-size container named "order-ticket". From the md breakpoint (640px) the form becomes two columns and
the actions sit in a row. The form follows its container width, not the viewport.

## Dark-theme token mapping

Fields, borders and text use --ds-surface, --ds-border-strong and --ds-text; the disabled button uses --ds-text-muted. No
per-theme override is needed. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the form stays one column, which still shows every field.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The session check takes a boolean from the caller. Time-zone conversion of the session calendar is a named gap of the
  instrument model.
- Margin headroom and quantity limits from the venue are not modeled; the ticket checks lot size and tick only.
- The review shows the notional only, not fees or margin; those need the account model.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
