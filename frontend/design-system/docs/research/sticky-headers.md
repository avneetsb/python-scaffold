# Research: sticky headers (header that stays at the top of its region, compact after a threshold, region named)

Bead: scaffold-rx1.4.12.13 (catalog component Sticky headers). Retrieved 2026-12-12: full page reads of the MDN position
page and the caniuse sticky table, plus the Microsoft Learn command bar page for the sticky-bar caution, within the K3
budget.

## Sources and quotes

MDN position, sticky (read in full, 2026-12-12, https://developer.mozilla.org/en-US/docs/Web/CSS/position):

- Note that a sticky element "sticks" to its nearest ancestor that has a "scrolling mechanism".
- "A stickily positioned element is an element whose computed position value is sticky."
- "Scrolling elements containing fixed or sticky content can cause performance and accessibility issues."

Microsoft Learn command bar (read in full, 2026-12-12,
https://learn.microsoft.com/en-us/windows/apps/design/controls/command-bar):

- "We recommend avoiding sticky command bars because they don't conform to users' expectations for light dismiss and
  keyboard focus behavior"

caniuse CSS position: sticky (fetched 2026-12-12, https://caniuse.com/css-sticky): the first supported version in the
table is Chrome 91, Safari 7.1 and Firefox 59.

## Findings and decision

1. The header is `position: sticky; top: 0` inside a region that scrolls. MDN: a sticky element sticks to its nearest
   scrolling ancestor, so the scroll container is the region itself.
2. The header shrinks (`data-compact="true"`, a smaller minimum height and a smaller title) once the scroll position
   passes the threshold (`isCompactHeader`). Before that it is full size.
3. The region is keyboard-focusable and named "<title> content", so the sticky header is in a named landmark-like region
   and keyboard users can scroll it.
4. A sticky header is a non-interactive heading, so it carries no touch target. The header is not a command bar: the
   Microsoft caution against sticky command bars is why no commands are placed in it.
5. Empty content says `Nothing below this header.` Loading and error do not apply: the header is static text.

## Conflict and choice

- Sticky header versus sticky command bar (Microsoft caution): keeping commands in a sticky bar breaks light-dismiss and
  focus expectations. Choice: a sticky heading only; commands belong in the toolbar components.

## Responsive behaviour

- Root is an inline-size container named `sticky-header`. Header padding grows from 640 CSS pixels (md). The region is
  capped at 240 CSS pixels tall.

## Dark-theme token mapping

- The header background uses `--ds-surface` and its bottom border `--ds-border`; the title uses `--ds-text`.

## Browser notes

- Sticky: caniuse first supported version is Chrome 91, Safari 7.1 and Firefox 59 (table above). Browsers that lack it
  show the header at its normal position, which is still readable.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110.

## Comparable systems surveyed

- Microsoft Learn command bar (read in full, above, for the sticky caution).
- Not completed: two sticky-header systems were not read in full in this session.

## Gaps (named, not closed)

- Two sticky-header systems are not surveyed; this record is partial.
- The threshold value (80 CSS pixels) is a choice, not a measured value.
- Sticky behaviour across Chrome, Safari and Firefox is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
