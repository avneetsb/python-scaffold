# Research: sticky footers (footer at the bottom edge of its region, shown after a threshold, empty text named)

Bead: scaffold-rx1.4.12.14 (catalog component Sticky footers). Retrieved 2026-12-12: full page reads of the MDN position
page and the caniuse sticky table, within the K3 budget.

## Sources and quotes

MDN position, sticky (read in full, 2026-12-12, https://developer.mozilla.org/en-US/docs/Web/CSS/position):

- Note that a sticky element "sticks" to its nearest ancestor that has a "scrolling mechanism".
- "Scrolling elements containing fixed or sticky content can cause performance and accessibility issues."

caniuse CSS position: sticky (fetched 2026-12-12, https://caniuse.com/css-sticky): the first supported version in the
table is Chrome 91, Safari 7.1 and Firefox 59.

## Findings and decision

1. The footer is `position: sticky; bottom: 0` inside a region that scrolls, so it stays at the bottom edge of the region
   while the rows move under it.
2. The footer appears only once the scroll position passes the threshold (`isFooterVisible`). Before that it is not
   rendered at all, so a screen reader does not announce an empty footer.
3. The footer is a `footer` element with its text as its name, so it is announced as content information with the text
   the caller gives.
4. Empty text is named as "Nothing to save", so an empty footer is not silent.
5. The footer holds status text only. It has no controls, so it has no touch target; controls belong in a toolbar.
6. Loading and error do not apply to the footer: it shows status, not a fetch result.

## Conflict and choice

- Always-visible footer versus threshold-revealed footer: the existing contract reveals the footer after the threshold
  so a short page does not show a redundant footer. Choice: reveal after threshold; the reveal is recorded here.

## Responsive behaviour

- Root is an inline-size container named `sticky-footer`. Footer padding grows from 640 CSS pixels (md). The region is
  capped at 240 CSS pixels tall.

## Dark-theme token mapping

- The footer background uses `--ds-surface`, its top border `--ds-border`, and its text `--ds-text`.

## Browser notes

- Sticky: caniuse first supported version is Chrome 91, Safari 7.1 and Firefox 59 (table above). Where sticky is not
  supported the footer sits at the end of the content, which is still readable.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110.

## Comparable systems surveyed

- Not completed. No sticky-footer design system guidance was read in full for this component in this session.

## Gaps (named, not closed)

- Three sticky-footer systems are not surveyed; this record is partial.
- The threshold value (40 CSS pixels) is a choice, not a measured value.
- Sticky behaviour across the three engines is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
