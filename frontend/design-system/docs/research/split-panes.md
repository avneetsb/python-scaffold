# Research: split panes (two panes and a keyboard-operable divider, minimum sizes, value and limits exposed)

Bead: scaffold-rx1.4.12.10 (catalog component Split panes). Retrieved 2026-12-12: full page reads of the W3C ARIA
Authoring Practices window splitter pattern and the Microsoft Learn split view page, with the MDN resize property page,
within the K3 budget.

## Sources and quotes

W3C ARIA APG window splitter (read in full, 2026-12-12,
https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/):

- "The element that serves as the focusable splitter has role separator."
- "The separator element has the aria-valuenow property set to a decimal value representing the current position of the
  separator."
- "The separator element has the aria-valuemin property set to a decimal value that represents the position where the
  primary pane has its minimum size."
- "Left Arrow : Moves a vertical splitter to the left."
- "Home (Optional): Moves splitter to the position that gives the primary pane its smallest allowed size."

Microsoft Learn split view (read in full, 2026-12-12,
https://learn.microsoft.com/en-us/windows/apps/design/controls/split-view):

- "A split view's content area is always visible."

MDN resize (read in full, 2026-12-12, https://developer.mozilla.org/en-US/docs/Web/CSS/resize):

- "The resize CSS property sets whether an element is resizable, and if so, in which directions."

## Findings and decision

1. The divider is a focusable `separator` with `aria-orientation` vertical, `aria-valuenow`, `aria-valuemin` and
   `aria-valuemax`, and `aria-controls` naming the primary pane (APG window splitter).
2. Left and Right move the divider one step of 5 percent; Home and End move it to the minimum and maximum (APG).
3. A minimum on each side means neither pane can vanish (`clampSplit`); the value is clamped before it is stated.
4. The divider's hit area is 44 CSS pixels wide, so it is operable by touch as well as by pointer.
5. Two buttons ("Move divider left" and "Move divider right") give a single-pointer path that does not need a drag.
6. Loading, empty and error states do not apply: a split always has two panes. Disabled does apply: the divider leaves
   the tab order and the buttons are disabled.

## Conflict and choice

- Native CSS `resize` (MDN: the element is resizable in the stated directions, with a browser handle) versus the APG
  separator: the native handle is pointer-only and is not exposed as a separator. Choice: the APG separator with keys
  and buttons; native `resize` is not used.

## Responsive behaviour

- Root is an inline-size container named `split`. Pane padding grows from 640 CSS pixels (md). The panes stay side by
  side at every width, so the value is always visible.

## Dark-theme token mapping

- The divider border uses `--ds-border`; pane text uses `--ds-text`.

## Browser notes

- The separator role and ARIA value attributes are standard across the three engines.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12).

## Comparable systems surveyed

- W3C APG window splitter (read in full, above). Microsoft Learn split view (read in full, above: the content area stays
  visible).
- Not completed: a third split-pane system was not read in full in this session.

## Gaps (named, not closed)

- A third split-pane system is not surveyed; this record is partial.
- Drag on the divider with a pointer is not implemented; the buttons and keys are the operable paths.
- Cross-engine behaviour is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
