# Research: rich tooltips (a titled hint with a longer body, still text only)

Bead: scaffold-rx1.4.9.7 (catalog component Rich tooltips). Retrieved 2026-12-12: each page below was fetched with curl and
its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG Tooltip pattern (https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/):

- "A hover that contains focusable elements can be made using a non-modal dialog."
- "Escape: Dismisses the Tooltip."
- "Tooltip widgets do not receive focus."

WCAG 2.2 Understanding 1.4.13 Content on Hover or Focus (https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html):

- "If pointer hover can trigger the additional content, then the pointer can be moved over the additional content without the additional content disappearing"

Carbon Design System tooltip (https://carbondesignsystem.com/components/tooltip/usage/):

- "Should not contain essential task instructions since a tooltip is not persistent."
- "Define a term or provide details for an inline item (definition tooltip)"

Primer tooltip (https://primer.style/product/components/tooltip/):

- "Tooltips add additional context to interactive UI elements and appear on mouse hover or keyboard focus."

Radix Primitives tooltip (https://www.radix-ui.com/primitives/docs/components/tooltip):

- "Opens when the trigger is focused or hovered."
- "disableHoverableContent"
- "No default value"

## Findings and decision

1. The rich tooltip has a title and a body, both plain text, and opens on focus or hover. It is the same mechanism as the
   plain tooltip, with a title line added above the body.
2. APG says a hover "that contains focusable elements can be made using a non-modal dialog". This preset has no links,
   buttons or inputs inside the tooltip, so it stays a tooltip and does not take focus. Content that needs a control
   belongs in a popover (see that record).
3. Carbon's definition-tooltip use ("provide details for an inline item") is the case this component serves.
4. Escape dismisses the tooltip and leaves focus on the trigger. The pointer can move onto the tooltip without it closing,
   because the tooltip is inside the same hover area (WCAG 1.4.13 hoverable).
5. Empty title and body show nothing. A disabled trigger is not focusable and shows nothing. Loading shows "Loading…" in
   place of the title and body; an error shows the error text.
6. Radix exposes a `disableHoverableContent` prop, and the fetched page gives it no default value. The choice to keep the
   tooltip hoverable is therefore made on WCAG 1.4.13, not on a Radix default.

## Keyboard and ARIA contract (APG)

- Focus on the trigger shows the tooltip; blur hides it.
- Escape dismisses the tooltip while focus stays on the trigger.
- The trigger is focusable (`tabindex="0"`) when enabled and carries `aria-describedby` while the tooltip is shown.
- The tooltip has role `tooltip`; it is not focusable and contains no controls.

## Responsive behaviour

The root is an inline-size container named `richtooltips`. The tooltip is 16rem wide below md and 22rem from md (640 CSS
pixels), capped at the viewport less a small margin. Title and body are stacked with `--ds-space-1` between them.

## Dark-theme token mapping

The tooltip uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its border, `--ds-radius-md` for
its corners and `--ds-shadow-md` for its shadow. The focus outline uses the constant brand hue `--ds-color-brand-600`. These
flip under `[data-theme="dark"]`, except the brand hue. Contrast per token pair in dark theme is not measured in this record.

## Browser notes

The tooltip is a `span` with `role="tooltip"`, placed by the kernel; it needs no native popover. Container size queries are
supported from Chrome 106, Safari 16.0 and Firefox 110 (https://caniuse.com/css-container-queries: "✅ 106 - 158: Supported",
"✅ 16.0 - 27.1: Supported", "✅ 110 - 161: Supported"). Chrome, Safari and Firefox were not run in a browser in this session;
cross-engine behaviour belongs to the browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System tooltip (https://carbondesignsystem.com/components/tooltip/usage/): learned, not used.
- GitHub Primer tooltip (https://primer.style/product/components/tooltip/): learned, not used.
- Radix Primitives tooltip (https://www.radix-ui.com/primitives/docs/components/tooltip): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No show delay is applied (see the tooltips record).
- The body is plain text; no rich markup, images or links are supported, which keeps the tooltip non-focusable.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
