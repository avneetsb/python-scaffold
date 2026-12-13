# Research: point-in-time as-of picker (value of a period as it was known on a chosen date)

Bead: scaffold-rx1.5.8.2 (Build Point-in-time as-of picker, family 5-8). Sources were retrieved on 2026-12-12 in
scaffold-rx1.1.22 and are recorded in docs/research/finance/fin-compare.md. The quotes below are copied from that
record
and were not re-fetched in this leaf. The as-of series contract is src/finance/asof.ts (scaffold-rx1.2.25).

## Sources and quotes

filed in
June can change a value reported in February's 10-K." Each value comes "from the latest filing on or before that
date".

- Arche, https://arche.fi/learn/point-in-time-data: "Point-in-time means 'as it could be known on that date'".
- Xfinlink, https://xfinlink.com/docs/point-in-time: "A point-in-time query returns only what had been published by a
  given date."
- W3C WCAG 2.2, Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not used as the
  only
  visual means of conveying information".

## Findings and decision

1. A value is read as of a chosen date and comes from the latest revision known on or before it (Thaler, Xfinlink). A
   restatement made later does not change an earlier answer, so the picker never reads a figure before it was known.
2. The choices offered are the distinct times a revision of the period became known. Only those times change the
   answer,
   so every option is a real point in the revision history (Arche's "as it could be known on that date").
3. The readout states the as-of date, the exact decimal value from finance/money (no floating point), the date the
   revision became known, and how many revisions were known by then (Xfinlink's separate dates).
4. The select is a native control with a 44 by 44 pixel minimum, so keyboard and screen-reader behavior come from the
   platform. The readout is a status region, so a change is announced.
5. A period with no revisions disables the select and says so in words.

## States

A period with no revisions: disabled select and "No revisions of {period} are recorded." Before the first known time:
"Nothing was known for {period} as of {date}." Both are text, not an empty plot.

## Keyboard and ARIA

A labeled native select ("As of") with focus-visible outline. The readout is a polite status region. The region is
named
by the title.

## Responsive behavior

Inline-size container named "point-in-time-picker"; the md breakpoint is 640 px, where the label gap widens.

## Dark-theme token mapping

Surface, border and text use the --ds-surface, --ds-border and --ds-text tokens; the focus outline uses
--ds-color-brand-600. The light and dark stories set data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- The as-of date is chosen from known-at times only; a free date entry is not built.
- The filing date of the row is not shown separately; the readout gives the knowledge date.
- Dates are shown in UTC so the text does not depend on the locale or time zone.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
