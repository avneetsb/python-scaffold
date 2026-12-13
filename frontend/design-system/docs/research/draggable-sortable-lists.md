# Research: draggable and sortable lists (reorder by buttons as the single-pointer alternative, announced position, ends disabled)

Bead: scaffold-rx1.4.12.4 (catalog component Draggable/Sortable lists). Retrieved 2026-12-12: one full page read of the
W3C WCAG 2.2 dragging-movements page, plus the WCAG 2.2 reflow page for the narrow layout, within the K3 budget.

## Sources and quotes

W3C WCAG 2.2, Understanding dragging movements (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html):

- "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging,
  unless dragging is essential or the functionality is determined by the user agent and not modified by the author."
- "The intent of this success criterion is to ensure functionality that uses a dragging movement has another single
  pointer mode of operation without the need for the dexterity required to drag elements."
- "Note that the single pointer alternative can't exclusively rely on a path-based gesture, such as swiping or
  "flicking", as this would fail the requirements of 2.5.1 Pointer Gestures."

W3C WCAG 2.2, Understanding reflow (read in full, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/reflow.html):

- "320 CSS pixels is equivalent to a starting viewport width of 1280 CSS pixels wide at 400% zoom."

## Findings and decision

1. Reordering uses Move up and Move down buttons. Each is a single-pointer, no-drag alternative (WCAG 2.5.7 dragging
   movements). A pointer drag handle would be an addition, not a replacement, so the buttons stay the required path.
2. Buttons at the ends are disabled, so a move cannot go past the first or last item. The rule matches moveItem, which
   returns the list unchanged at the ends.
3. The new position is announced in a polite live region (`<item> is now at position N of M`), so a screen reader user hears
   the result of each move.
4. Every button is at least 44 by 44 CSS pixels (WCAG 2.2 enhanced target size).
5. The list is an ordered list (`ol`), so the position is part of the structure.

## Conflict and choice

- Native HTML drag and drop versus buttons: native drag is a pointer gesture, which WCAG 2.5.7 requires to have a
  single-pointer alternative. Choice: buttons are the implementation; native drag is not added in this bead.

## Responsive behaviour

- Root is an inline-size container named `sortable`. From 640 CSS pixels (md) items get wider horizontal padding.
- WCAG reflow (320 CSS pixels at 400% zoom) applies to each row. The label takes the flexible space and the buttons
  keep their 44 pixel minimum; reflow at 320 pixels is verified in the cross-engine pass (scaffold-rx1.2.16).

## Dark-theme token mapping

- Item text uses `--ds-text`; buttons use the surface tokens. No brand hue on item text.

## Browser notes

- Buttons, the ordered list and the live region use no browser-specific API.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12, https://caniuse.com/css-container-queries).

## Comparable systems surveyed

- Not completed. No design system that ships a reorder control was read in full for this component in this session.
  Primer ActionList (https://primer.style/product/components/action-list/) was read; its disabled rule is recorded in
  action-lists.md, not used here.

## Gaps (named, not closed)

- A pointer drag gesture is not implemented. The buttons satisfy the WCAG single-pointer rule; a drag handle is a later
  addition and needs its own research record.
- Three comparable reorder controls are not surveyed; this record is partial.
- Screen reader announcement wording is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
