# Research: resizable panels (fixed-step resize within limits, buttons as the single-pointer path, size announced)

Bead: scaffold-rx1.4.12.11 (catalog component Resizable panels). Retrieved 2026-12-12: full page reads of the W3C WCAG
2.2 dragging-movements page and the MDN resize property page, within the K3 budget.

## Sources and quotes

W3C WCAG 2.2, Understanding dragging movements (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html):

- "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging,
  unless dragging is essential or the functionality is determined by the user agent and not modified by the author."

MDN resize (read in full, 2026-12-12, https://developer.mozilla.org/en-US/docs/Web/CSS/resize):

- "The resize CSS property sets whether an element is resizable, and if so, in which directions."
- "The element displays a mechanism for allowing the user to resize it in the horizontal direction."

## Findings and decision

1. A resize is a step, not a drag. Each button changes the width by 50 CSS pixels, so the operation needs no dragging,
   which meets WCAG 2.5.7.
2. A step that would pass a limit is disabled: "Narrower" at the minimum, "Wider" at the maximum. The size is clamped
   before it is stated or reported (`clampSize`).
3. The new width is announced in a polite status line ("Width N px").
4. Each button is at least 44 by 44 CSS pixels.
5. The panel width is applied as an inline width with a maximum of 100 percent, so it cannot overflow a narrow container.

## Conflict and choice

- Native CSS `resize` (MDN: the browser shows a resize mechanism in the stated direction) versus step buttons: the native
  mechanism is pointer-only and does not meet WCAG 2.5.7 by itself. Choice: step buttons; native `resize` is not used.

## Responsive behaviour

- Root is an inline-size container named `resizable`. Panel padding grows from 640 CSS pixels (md). Below the width
  limit the panel shrinks to its container.

## Dark-theme token mapping

- The panel uses the surface tokens; the readout uses `--ds-text-muted`.

## Browser notes

- Buttons and inline widths are standard; no browser-specific API is used.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12).

## Comparable systems surveyed

- Native CSS resize (MDN, read in full, above) is the comparison used; it was rejected for the reason above.
- Not completed: two resizable-panel systems were not read in full in this session.

## Gaps (named, not closed)

- Two resizable-panel systems are not surveyed; this record is partial.
- Drag-to-resize with a pointer is not implemented; the steps are the only operable path.
- Keyboard step size (50 px) is not tuned against user testing; it is recorded as a choice, not a measured value.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
