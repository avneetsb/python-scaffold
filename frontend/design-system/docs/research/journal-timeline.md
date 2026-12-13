# Research: journal timeline (one trade's entries, exits and notes in time order)

Bead: scaffold-rx1.5.1.2 (catalog component Journal timeline). Time and list quotes are checked verbatim against text
retrieved for docs/research/timelines.md (bead scaffold-rx1.4.16.1, fetched in full with curl). Journal-domain quotes are
carried from docs/research/finance/fin-journal.md (bead scaffold-rx1.1.23).

## Sources and quotes

Timeline and time (as quoted in timelines.md):

- Wikipedia, Timeline (https://en.wikipedia.org/wiki/Timeline): "A timeline is a list of events displayed in
  chronological order."
- MDN, the time element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time): "It may include the datetime
  attribute to translate dates into machine-readable format, allowing for better search engine results or custom
  features such as reminders."

Journal domain (carried from fin-journal.md; learned, not used):

- Session Clips, https://sessionclips.com/guide/trade-journaling-best-practices/: capture "1. Pre-trade chart (the
  reason) 2. Entry moment (the trigger) 3. Exit moment (the outcome + management)".
- Trading Metrics, https://www.tradingmetrics.com/en/app-docs/trade-journal/add-new-trade: the journal can
  "filter performance by portfolio, broker, asset, direction, plan, and emotional state".

Status messages (as quoted in audit-trail-logs.md):

- W3C WCAG 2.2, Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): "status messages can
  be programmatically determined through role or properties such that they can be presented to the user by assistive
  technologies without receiving focus".

Design systems surveyed (learned, not used; the list rules come from the sources above):

- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/), as quoted in timelines.md: "Use
  the table component to make information easier to compare and scan for users."
- Atlassian Design System, components (https://atlassian.design/components/), as quoted in timelines.md.
- Carbon Design System, date picker (https://carbondesignsystem.com/components/date-picker/usage/), as listed in
  timelines.md.

The journal products are trading-journal apps and guides, not design systems; the deviation is stated here, as in
fin-journal.md. No code is copied from any surveyed system.

## Findings and decision

1. Events are read oldest first, because the timeline tells one trade's story from the plan to the exit (Wikipedia; the
   Session Clips order is pre-trade, entry, exit). `timelineFor` sorts a copy; equal times keep their input order.
2. Each event shows a fixed UTC stamp, "2026-12-01 09:30 UTC" (`formatJournalTime`), so the same event reads the same in
   every time zone. The stamp sits in a `time` element with a machine-readable `dateTime` (MDN).
3. Three kinds of event: entry, exit, note. A select filters by kind ("Show"), which matches the filter-by-state idea in
   Trading Metrics. The filter has a visible label.
4. The count of shown events is a status region ("Showing N of M events."), so a change in what is shown is announced
   without moving focus (WCAG status messages).
5. The list is an ordered list with a left rule. It is not a table: each event is one sentence of prose, and the list
   keeps the reading order.

## States

Default shows three events and the filter set to All. Empty says "No journal entries for this trade." and hides the
filter. A filter with no match shows "Showing 0 of N events." with no items. Loading is a status region; error is an
alert region. Disabled disables the filter and sets aria-disabled on the region.

## Keyboard and ARIA

Tab reaches the filter; the native select keys change it. The events are plain list items with no focus stops, so there
is no roving focus to manage. The region is named by the label; the filter is labelled "Show".

## Responsive behaviour

The root is an inline-size container named "journal-timeline". Below the md breakpoint (640px) the time sits above its
text. From md the time takes a 14rem column, so the kind and text line up. The filter select has a 44px minimum height
at every size.

## Dark-theme token mapping

The rule uses --ds-border-strong; the select uses --ds-surface, --ds-border-strong and --ds-text. The text uses the
inherited --ds-text. All flip under [data-theme="dark"]. Light and dark stories are provided.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries), as recorded in audit-trail-logs.md. Below
  the supported versions the time stacks above the text, which is still readable.
- `Intl` is not used for the stamp; the stamp comes from `Date.prototype.toISOString`, which every engine supports.
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- Grouping by day and sticky day headers are not built; a long trade history needs the virtualized list kernel.
- The stamp is UTC only; showing the exchange's local time needs the time and session kernel.
- The filter has one kind at a time; combining kinds or filtering by emotion tag is not built.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
