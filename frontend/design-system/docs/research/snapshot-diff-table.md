# Research: snapshot diff table (what changed between two dated snapshots, row by row)

Bead: scaffold-rx1.5.8.3 (Build Snapshot diff table, family 5-8). Sources were retrieved on 2026-12-12 in
scaffold-rx1.1.22 and are recorded in docs/research/finance/fin-compare-extra.md. The quotes below are copied from
that
record and were not re-fetched in this leaf.

## Sources and quotes

- Skyvia,
  the Changed view allows comparison of data across snapshots and shows the changes between them (paraphrase)
- Y42 data diff, https://www.y42.com/blog/data-diff: a diff "identif[ies] changes at the row and column level—whether
  they're updates, deletions, or additions."
  that
  manual review misses."
- W3C WCAG 2.2, Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not used as the
  only
  visual means of conveying information".

## Findings and decision

1. Two snapshots are compared by key. A key in only the later snapshot is added, a key in only the earlier one is
   removed, and a key in both with a different figure is updated; otherwise it is unchanged (Y42's updates, deletions
   and additions).
2. The default view lists only changed rows, with an unchanged-rows checkbox (Skyvia's Changed view).
3. Every status is a word (Added, Removed, Updated, Unchanged), and the change is a signed exact decimal, so a change
   is
   never shown by color alone (WCAG Use of Color).
4. Figures are integer minor units (decision D8). The change is an exact integer difference, with a missing side
   counted
   as zero.
5. The summary sentence gives the counts of changed rows and of each kind of change.

## States

No rows: the table is empty and the summary reads 0 changed of 0 rows. The label around the native checkbox is at least
44 pixels tall, so the target is the label.

## Keyboard and ARIA

A labeled native checkbox. The table has a caption, column headers with scope, and each key is a row header. Each row
carries its status in text.

## Responsive behavior

Inline-size container named "snapshot-diff-table"; cell padding widens at the md breakpoint (640 px).

## Dark-theme token mapping

Text uses --ds-text and --ds-text-muted; borders use --ds-border. There is no color coding. The light and dark stories
set
data-theme.

## Browser notes

- Not run in a browser in this session; the matrix pass covers Chrome, Safari and Firefox.

## Gaps (named, not closed)

- Only keyed rows are compared. A column-level diff within a row, and a formula diff (LineDiff), are not built.
- No export of the diff is offered.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
