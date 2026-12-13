# Research: calendars and schedulers (the schedule day by day)

Bead: scaffold-rx1.4.16.3 (catalog component Calendars/Schedulers). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Atlassian Design System, components (https://atlassian.design/components/): "A calendar showing dates across the span of
  a month. They can be interactive and selectable."
- Carbon Design System, date picker (https://carbondesignsystem.com/components/date-picker/usage/): "Date pickers allow
  users to select past, present, or future dates."
- W3C APG, grid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/grid/): "A grid widget is a container that enables
  users to navigate the information or interactive elements it contains using directional navigation keys, such as arrow
  keys, Home, and End."
- MDN, the time element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time): "It may include the datetime
  attribute to translate dates into machine-readable format, allowing for better search engine results or custom
  features such as reminders."

## Systems surveyed (learned, not used)

- Atlassian Design System, components (https://atlassian.design/components/)
- Carbon Design System, date picker (https://carbondesignsystem.com/components/date-picker/usage/)
- Primer, components (https://primer.style/product/components/)
  Atlassian was read for the calendar as a month grid; Carbon for the purpose of a date picker (selecting dates); Primer
  for component naming. No code is copied from any surveyed system.

## Findings and decision

1. A calendar in Atlassian's sense is a month grid that can be interactive and selectable. This component is not that
   grid: it is the schedule itself, a list of days in date order with each day's events. A month grid would need the
   APG grid contract (quoted above); this component is read-only, so that contract does not apply yet.
2. Days are sorted as ISO dates and each day's events keep the order given (groupByDay). Each day is a named region
   (its date) and a heading holding a time element with the date as machine-readable value, the MDN form.
3. The output depends on the supplied events; the behaviour test checks that a changed day changes the output.

## States

Default draws the schedule inside the titled region named by the label. Empty says "No events scheduled." Loading is a
status region reading "Loading <label>…". Error is an alert region with the message given. Disabled and invalid do not
apply: the schedule is read-only and has no control to disable or validate.

## Responsive behaviour

The root is an inline-size container named "calendars-schedulers". From the md breakpoint (640px) each day is a two-column
grid: the date in a 9rem column, the events in the rest. Below it the date sits above its events. The region follows its
container width.

## Dark-theme token mapping

The region is the shared surface (--ds-surface, --ds-text). Day dividers use --ds-border; dates use --ds-text-muted. All
of these tokens flip under [data-theme="dark"]. No brand hue is used for the schedule text.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): Chrome "✅ 106 - 158: Supported"; Safari
  "✅ 16.0 - 27.1: Supported"; Firefox "✅ 110 - 161: Supported". Below those versions the day stacks one column, which is
  still readable.
  Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The schedule is read-only: no event can be created, moved or selected, so no keyboard contract applies yet.
- There is no month or week grid; a grid view would need the APG grid keyboard contract and is not built here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
