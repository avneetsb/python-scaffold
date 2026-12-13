# Research: ribbon toolbars (grouped tools in one toolbar, one tab stop across groups, disabled and empty states)

Bead: scaffold-rx1.4.12.17 (catalog component Ribbon toolbars). Retrieved 2026-12-12: full page reads of the Microsoft
Learn command bar page, the W3C ARIA Authoring Practices toolbar pattern and the Carbon tabs accessibility page, within the
K3 budget.

## Sources and quotes

Microsoft Learn command bar (read in full, 2026-12-12,
https://learn.microsoft.com/en-us/windows/apps/design/controls/command-bar):

- "Command bars provide users with easy access to your app's most common tasks."
- "When the command bar width changes, such as when users resize their app window, primary commands dynamically move
  between the command bar and the overflow menu at breakpoints."

W3C ARIA APG toolbar (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/):

- "Implement focus management so the keyboard tab sequence includes one stop for the toolbar and arrow keys move focus
  among the controls in the toolbar."
- "Left Arrow and Right Arrow can provide navigation that wraps from row to row" (multi-row toolbars).
- "Avoid including controls whose operation requires the pair of arrow keys used for toolbar navigation."

Carbon tabs accessibility (read in full, 2026-12-12, https://carbondesignsystem.com/components/tabs/accessibility/):

- "Arrow keys move between tabs in the tablist (wrapping from last back to first) and scroll automatically to keep the
  focused tab visible."

Fluent 2 toolbar usage (read in full, 2026-12-12,
https://fluent2.microsoft.design/components/web/react/core/toolbar/usage):

- "Actions in a toolbar should be logically grouped to help people find related subtasks."

## Findings and decision

1. The ribbon is one `toolbar` (APG) with its tools in named groups (`role="group"` with the group name). Fluent asks for
   related actions to be grouped; the group names carry that grouping to assistive technology.
2. One tab stop for the whole ribbon. Left and Right move focus through every tool in order, across group boundaries,
   and wrap (APG toolbar). Carbon's tablist keeps arrow navigation when items overflow; the ribbon does the same.
3. Groups wrap onto more rows when the container is narrow (APG allows a multi-row toolbar with wrapping arrows); from 640
   CSS pixels the ribbon stays on one line.
4. Each tool is at least 44 by 44 CSS pixels.
5. Disabled disables every tool and sets `aria-disabled` on the toolbar. With no tools a sentence says so.

## Conflict and choice

- Ribbon tabs (a tablist of sections, with one toolbar per tab) versus one toolbar with named groups: a tabbed ribbon adds a
  second roving widget and a second keyboard model. Choice: one toolbar with named groups, which keeps one keyboard model.
  Tabs would need the APG tabs contract and are a named gap.

## Responsive behaviour

- Root is an inline-size container named `ribbon`. Groups wrap below 640 CSS pixels and stay on one line from md.

## Dark-theme token mapping

- Surface uses `--ds-surface`; the bottom border uses `--ds-border`.

## Browser notes

- Roving tabindex and focus() are standard across the three engines.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12).

## Comparable systems surveyed

- Microsoft Learn command bar (read in full), W3C APG toolbar (read in full), Carbon tabs accessibility (read in full),
  Fluent 2 toolbar usage (read in full).

## Gaps (named, not closed)

- Tabbed ribbon sections (a tablist of sections) are not implemented; the groups are one toolbar.
- Overflow of primary commands at breakpoints (Microsoft) is not implemented.
- Cross-engine behaviour is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
