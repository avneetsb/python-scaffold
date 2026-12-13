# Research: floating toolbars (APG toolbar with one tab stop, arrow keys wrap, small floating surface, disabled state)

Bead: scaffold-rx1.4.12.15 (catalog component Floating toolbars). Retrieved 2026-12-12: full page reads of the W3C ARIA
Authoring Practices toolbar pattern and the Fluent 2 toolbar usage page, plus the Microsoft Learn command bar page, within
the K3 budget.

## Sources and quotes

W3C ARIA APG toolbar (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/):

- "Implement focus management so the keyboard tab sequence includes one stop for the toolbar and arrow keys move focus
  among the controls in the toolbar."
- "The element that serves as the toolbar container has role toolbar."
- "If the toolbar has a visible label, it is referenced by aria-labelledby on the toolbar element."
- "Home (Optional): Moves focus to first element."
- "End (Optional): Moves focus to last element."

Fluent 2 toolbar usage (read in full, 2026-12-12,
https://fluent2.microsoft.design/components/web/react/core/toolbar/usage):

- "Place toolbars so that they're useful when people need them, with the commands that people are most likely to want."

Microsoft Learn command bar (read in full, 2026-12-12,
https://learn.microsoft.com/en-us/windows/apps/design/controls/command-bar):

- "Command bars can be placed at the top of the app window, at the bottom of the app window, and inline, by embedding
  them in a layout control such as Grid."

## Findings and decision

1. The floating toolbar is one `toolbar` (APG) with one tab stop. The first tool is in the tab order and the others are
   `tabindex -1` (roving tabindex).
2. Left and Right move focus and wrap at both ends; Home and End jump to the ends (APG toolbar; `nextRovingIndex`).
3. The toolbar is labelled ("Selection tools") so it is announced by name.
4. A floating surface uses a raised shadow and the surface token; it is placed by its caller over the content, so the
   component does not compute a position.
5. Each tool is at least 44 by 44 CSS pixels. Disabled disables every tool and sets `aria-disabled` on the toolbar.
6. With no tools the toolbar is replaced by a sentence. Loading and error do not apply to a toolbar of commands.

## Conflict and choice

- Floating placement computed by the component versus placement by the caller: Microsoft lists placement as a layout
  choice (the bar is embedded in a layout control). Choice: the caller places the toolbar; the component does not
  position itself.

## Responsive behaviour

- Root is an inline-size container named `floating`. Tools wrap below 640 CSS pixels (flex-wrap) and stay on one line
  from md.

## Dark-theme token mapping

- Surface uses `--ds-surface`, the raised edge `--ds-shadow-md`, the corner `--ds-radius-lg`.

## Browser notes

- Roving tabindex and focus() are standard across the three engines.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12).

## Comparable systems surveyed

- W3C APG toolbar (read in full, above), Fluent 2 toolbar usage (read in full, above), Microsoft Learn command bar (read in
  full, above).

## Gaps (named, not closed)

- Overflow for a floating toolbar with many tools is not implemented: the tools wrap instead.
- Focus restoration when the floating toolbar closes is the caller's responsibility.
- Cross-engine focus behaviour is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
