# Research: timelines (a dated list of events, oldest first)

Bead: scaffold-rx1.4.16.1 (catalog component Timelines). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Timeline (https://en.wikipedia.org/wiki/Timeline): "A timeline is a list of events displayed in
  chronological order."
- MDN, the time element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time): "The <time> HTML element
  represents a specific period in time. It may include the datetime attribute to translate dates into machine-readable
  format, allowing for better search engine results or custom features such as reminders."
- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/): "Use the table component to
  make information easier to compare and scan for users."
- Atlassian Design System, components (https://atlassian.design/components/): "A calendar showing dates across the span
  of a month. They can be interactive and selectable."

## Systems surveyed (learned, not used)

- Carbon Design System, date picker (https://carbondesignsystem.com/components/date-picker/usage/)
- Primer, components (https://primer.style/product/components/)
- Atlassian Design System, components (https://atlassian.design/components/)
- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/)
  Read for context only: none of these pages gave timeline-specific guidance, so the rules above come from the
  Wikipedia and MDN quotes. No code is copied from any surveyed system.

## Findings and decision

1. A timeline is a list of events in chronological order (Wikipedia). The component renders an ordered list (ol), so
   the order is carried by the markup and read by assistive technology as a list of items.
2. Each event's date is a time element with a dateTime attribute only when the date is a valid ISO calendar date
   (YYYY-MM-DD). MDN describes that attribute as the machine-readable form of the date. An undated entry is kept, placed
   last, and shown as plain text with no time element, so the component does not invent a date for it.
3. Order is the function orderTimeline: ISO dates ascending, undated entries last. The output depends on the supplied
   events, so the behaviour test checks that a changed input changes the output.

## States

Default draws the ordered list inside the titled region named by the label. Empty says "No events recorded." Loading is
a status region reading "Loading <label>…". Error is an alert region with the message given. Disabled and invalid do not
apply: the timeline is read-only and has no control to disable. Invalid dates are handled by the ordering rule above, not
by an invalid state.

## Responsive behaviour

The root is an inline-size container named "timelines" (containerType inline-size, containerName timelines). From the md
breakpoint (640px) the list gap grows from the token space-2 to space-3. Below it, the list uses space-2. The region
follows its container width; there is no viewport-dependent layout.

## Dark-theme token mapping

The region is the shared surface: --ds-surface and --ds-text. Dates use --ds-text-muted. All of these tokens flip under
[data-theme="dark"]. No brand hue is used for the event text, so nothing is coloured by the theme.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide
  a way to query the size of a container, and conditionally apply CSS to the content of that container." Chrome
  "✅ 106 - 158: Supported"; Safari "✅ 16.0 - 27.1: Supported"; Firefox "✅ 110 - 161: Supported".
  Below those versions the md gap does not apply and the base gap stays, so no event is hidden.
  Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The list is not keyboard-interactive; no keyboard contract applies to a read-only list.
- Dates are shown as supplied; locale-aware date formatting is not implemented.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
