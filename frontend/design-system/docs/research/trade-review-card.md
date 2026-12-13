# Research: trade review card (daily review: plan followed, net P&L, expectancy, win rate, checklist, largest mistake)

Bead: scaffold-rx1.5.1.3 (catalog component Trade review card). The review quotes are carried from
docs/research/finance/fin-journal.md (bead scaffold-rx1.1.23, retrieved with web_search in that session). The checkbox
quotes are checked verbatim against text fetched for docs/research/checkboxes.md and this record (see below).

## Sources and quotes

Daily review (carried from fin-journal.md; learned, not used):

- One Trade Journal, https://onetradejournal.com/learn/trading-journal-format: a daily note with "Trades taken", "Plan
  followed" (for example "1 of 2"), and "Net P&L".
- Pomegra daily review,
  https://pomegra.io/learn/library/track-e-trading-risk/active-trading/chapter-09-trading-journal/journal-review-routine-daily:
  a checklist of "(1) thesis accuracy, (2) entry quality, (3) emotional discipline, (4) exit discipline, (5) outcome
  category", and "Identify the single largest mistake from today".

Checkboxes (fetched or quoted in checkboxes.md):

- GOV.UK Design System, checkboxes (https://design-system.service.gov.uk/components/checkboxes/), fetched for this
  record: "Always position checkboxes to the left of their labels." and "Do not assume that users will know how many
  options they can select based on the visual difference between radios and checkboxes alone."
- W3C ARIA APG, Checkbox (Mixed-State) example (https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/), fetched for this
  record: "When the checkbox has focus, pressing the Space key changes the state of the checkbox." The example uses "a
  group of two-state HTML checkboxes contained in an HTML fieldset".
- PatternFly checkbox, https://www.patternfly.org/components/forms/checkbox/design-guidelines/, as quoted in
  checkboxes.md: use checkboxes for "5 or fewer options".

Design systems surveyed (learned, not used):

- GOV.UK Design System (link above).
- PatternFly (link above).

The review products above are trading-journal apps and guides, not design systems; the deviation is stated here, as in
fin-journal.md. No code is copied from any surveyed system.

## Findings and decision

1. The summary is computed exactly in minor units (`reviewSummary`): trades taken, trades that followed the plan, net P&L
   (`sum`), expectancy (`expectancyMinor`, average net P&L per trade rounded half away from zero) and win rate
   (`winRate`, the fraction with positive net P&L). Percent is shown through `formatBpsAsPercent`.
2. "Plan followed" reads "2 of 3", as in One Trade Journal.
3. The checklist has five items in Pomegra's order. Five items are within the checkbox limit of PatternFly; each item is
   its own labelled checkbox, Space changes it (APG), and the checkboxes sit in a fieldset with a legend (GOV.UK, APG).
   The count line ("Checklist: N of 5 done.") is a status region.
4. "Largest mistake today" is one labelled textarea with the design hint asking the user to name one mistake and the rule that changes it
   (design copy) Pomegra
   asks for the single largest mistake; the rule change follows One Trade Journal's review.
5. No trades says "No trades to review today." in place of the summary, rather than a zero P&L. The checklist and the
   mistake field stay available.

## States

Default shows three trades, the summary and an unticked checklist. Empty shows the no-trades line and the checklist.
Loading is a status region; error is an alert region. Disabled disables every checkbox and the textarea, and sets
aria-disabled on the region.

## Keyboard and ARIA

Tab moves through the checkboxes and the textarea; Space toggles a checkbox (APG). The checkboxes are native inputs inside
label elements, so the whole label row is clickable (Nova Scotia). The region is named by the label; the checklist has a
legend.

## Responsive behaviour

The root is an inline-size container named "trade-review-card". From md (640px) the summary is a two-column definition
list; below it is one column. Checkbox rows have a 44px minimum height at every size, meeting the enhanced target size
(WCAG 2.2, as quoted in audit-trail-logs.md).

## Dark-theme token mapping

The summary labels use --ds-text-muted and the values use --ds-text. The checklist frame uses --ds-border, and the
textarea uses --ds-surface and --ds-border-strong. All flip under [data-theme="dark"]. Light and dark stories are provided.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries), as recorded in audit-trail-logs.md. Below
  the supported versions the summary stacks in one column, which is still usable.
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- Expectancy, profit factor and max drawdown definitions are not sourced in fin-pnl.md; expectancy here is the standard
  average net P&L per trade and is a gap for the metrics bead.
- The five review questions are a starting set from one guide; they are not validated for any user group.
- The "one rule change" that should follow the largest mistake is a hint only; the card does not store it.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
