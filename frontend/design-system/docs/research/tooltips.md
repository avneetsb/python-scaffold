# Research: tooltips (a short hint on hover or focus, with Escape to dismiss)

Bead: scaffold-rx1.4.9.6 (catalog component Tooltips). Retrieved 2026-12-12: each page below was fetched with curl and its
text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG Tooltip pattern (https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/):

- "NOTE: This design pattern is work in progress; it does not yet have task force consensus."
- "A tooltip is a popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it."
- "Escape: Dismisses the Tooltip."
- "Tooltip widgets do not receive focus."
- "The element that triggers the tooltip references the tooltip element with aria-describedby."
- "If the tooltip is invoked when a pointing cursor moves over the trigger element, then it remains open as long as the
  cursor is over the trigger or the tooltip."

WCAG 2.2 Understanding 1.4.13 Content on Hover or Focus (https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html):

- "A mechanism is available to dismiss the additional content without moving pointer hover or keyboard focus"
- "If pointer hover can trigger the additional content, then the pointer can be moved over the additional content
  without the additional content disappearing"

Carbon Design System tooltip (https://carbondesignsystem.com/components/tooltip/usage/):

- "Should not contain essential task instructions since a tooltip is not persistent."
- "Tooltip directions, by default, are set to auto."

Primer tooltip (https://primer.style/product/components/tooltip/):

- "Tooltips add additional context to interactive UI elements and appear on mouse hover or keyboard focus."
- "Tooltips as a UI pattern should be the last resort for conveying information as they are hidden by default and often
  with zero or little visual indicator of its existence."

Radix Primitives tooltip (https://www.radix-ui.com/primitives/docs/components/tooltip):

- "Opens when the trigger is focused or hovered."
- "disableHoverableContent"

## Findings and decision

1. The tooltip opens on focus or hover and hides on blur or mouse leave. It is a child of the same hover area as its trigger,
   so the pointer can move onto it without it closing. This meets the WCAG 1.4.13 "hoverable" rule and the APG rule that
   the tooltip "remains open as long as the cursor is over the trigger or the tooltip".
2. Escape dismisses the tooltip, as the APG pattern requires. The tooltip is not focusable, so focus stays on the trigger.
3. The trigger has `aria-describedby` pointing at the tooltip only while the tooltip is shown; a hidden tooltip is not
   referenced. The tooltip element has role `tooltip`.
4. Placement uses the placement kernel with a preferred side of top, flipping below when there is no room above.
5. Empty text shows no tooltip. A disabled trigger is not focusable (`tabindex="-1"`, `aria-disabled`) and shows nothing.
   Loading shows "Loading…" in the tooltip; an error replaces the text with the error and sets `data-state="error"`.
6. The tooltip holds one short sentence. Carbon's rule that a tooltip "should not contain essential task instructions"
   applies: anything the user must act on belongs in the page, not the tooltip.
7. The APG tooltip page says its design pattern "is work in progress", so the keyboard and hover rules above are read
   from it with that caveat and checked against WCAG 1.4.13 as well.

## Keyboard and ARIA contract (APG)

- Focus on the trigger shows the tooltip; blur hides it.
- Escape dismisses the tooltip while focus stays on the trigger.
- The trigger is focusable (`tabindex="0"`) when enabled, and carries `aria-describedby` while the tooltip is shown.
- The tooltip has role `tooltip`; it is not focusable.

## Responsive behaviour

The root is an inline-size container named `tooltips`. The tooltip is at most `min(18rem, 100vw - 2 * space-2)` wide and
24rem wide from md (640 CSS pixels). The text is `--ds-text-sm`.

## Dark-theme token mapping

The tooltip uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its border, `--ds-radius-sm` for
its corners and `--ds-shadow-md` for its shadow. The focus outline uses the constant brand hue `--ds-color-brand-600`. These
flip under `[data-theme="dark"]`, except the brand hue. Contrast per token pair in dark theme is not measured in this record.

## Browser notes

The tooltip is a `span` with `role="tooltip"`, shown and placed with the kernel; it needs no popover support. Container size
queries are supported from Chrome 106, Safari 16.0 and Firefox 110 (https://caniuse.com/css-container-queries: "✅ 106 -
158: Supported", "✅ 16.0 - 27.1: Supported", "✅ 110 - 161: Supported"). Chrome, Safari and Firefox were not run in a
browser in this session; cross-engine behaviour belongs to the browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System tooltip (https://carbondesignsystem.com/components/tooltip/usage/): learned, not used.
- GitHub Primer tooltip (https://primer.style/product/components/tooltip/): learned, not used.
- Radix Primitives tooltip (https://www.radix-ui.com/primitives/docs/components/tooltip): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- There is no show delay. Radix sets a `delayDuration`; this preset shows on the first hover or focus.
- Touch devices have no hover; a touch user reaches the tooltip only by focus, which a tap may not give.
- Primer's warning that tooltips "should be the last resort for conveying information" is a design rule that the
  owner, not this preset, decides on use.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
