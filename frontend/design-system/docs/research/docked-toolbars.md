# Research: docked toolbars (toolbar fixed to an edge, never wraps, scrolls sideways when full, one tab stop)

Bead: scaffold-rx1.4.12.16 (catalog component Docked toolbars). Retrieved 2026-12-12: full page reads of the Fluent 2
toolbar usage page, the Microsoft Learn command bar page and the W3C ARIA Authoring Practices toolbar pattern, within the
K3 budget.

## Sources and quotes

Fluent 2 toolbar usage (read in full, 2026-12-12,
https://fluent2.microsoft.design/components/web/react/core/toolbar/usage):

- "A toolbar will grow to fit its parent container but will never wrap onto a second line."
- "In cases where there are more options than can fit, use the overflow utility."
- "For example, in a text editing app where someone's focus is always on creating content, it makes sense to have the
  toolbar with formatting options pinned to the top of the app."

Microsoft Learn command bar (read in full, 2026-12-12,
https://learn.microsoft.com/en-us/windows/apps/design/controls/command-bar):

- "Command bars can be placed at the top of the app window, at the bottom of the app window, and inline, by embedding
  them in a layout control such as Grid."
- "When the command bar width changes, such as when users resize their app window, primary commands dynamically move
  between the command bar and the overflow menu at breakpoints."

W3C ARIA APG toolbar (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/):

- "Implement focus management so the keyboard tab sequence includes one stop for the toolbar and arrow keys move focus
  among the controls in the toolbar."

## Findings and decision

1. A docked toolbar sits at the top or bottom edge (`data-edge`), with a border on the side that faces the content
   (Fluent: pinned to the top of the app; Microsoft: placed at the top or bottom of the window).
2. The toolbar never wraps (Fluent). When the tools are wider than the container the row scrolls sideways, so every tool
   stays reachable without an overflow menu.
3. One tab stop; Left and Right move focus and wrap (APG toolbar).
4. Each tool is at least 44 by 44 CSS pixels and does not shrink (`flex: 0 0 auto`).
5. Disabled disables every tool and sets `aria-disabled`. With no tools a sentence says so.

## Conflict and choice

- Overflow menu (Fluent, Microsoft: primary commands move to an overflow menu at breakpoints) versus sideways scrolling:
  an overflow menu needs a menu pattern that is not built in this bead. Choice: sideways scrolling; the overflow menu is
  a named gap.

## Responsive behaviour

- Root is an inline-size container named `docked`. Padding and gap grow from 640 CSS pixels (md).

## Dark-theme token mapping

- Surface uses `--ds-surface`; the edge border uses `--ds-border`.

## Browser notes

- `overflow-x: auto` and flex layout are standard across the three engines.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12).

## Comparable systems surveyed

- Fluent 2 toolbar usage (read in full, above), Microsoft Learn command bar (read in full, above), W3C APG toolbar (read in
  full, above).

## Gaps (named, not closed)

- The overflow menu that Fluent and Microsoft recommend is not implemented; a long docked toolbar scrolls instead.
- Sticky docking under a scrolling page is not part of this component (see sticky-headers.md).
- Cross-engine scrolling behaviour is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
