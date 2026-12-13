# Research: popovers (a small non-modal panel attached to a trigger)

Bead: scaffold-rx1.4.9.5 (catalog component Popovers). Retrieved 2026-12-12: each page below was fetched with curl and its
text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG Disclosure (Show/Hide) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/):

- "A disclosure is a widget that enables content to be either collapsed (hidden) or expanded (visible)."
- "When the content is visible, the element with role button has aria-expanded set to true."

MDN popover attribute (https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/popover):

- "Popover elements are hidden via display: none until opened via an invoking/control element"
- "Generally only one auto popover can be displayed on-screen at a time"

Carbon Design System popover (https://carbondesignsystem.com/components/popover/usage/):

- "A popover is a layer that appears above all other content on the page."
- "Avoid nesting popovers or placing popovers within other popovers."
- "Use when you need to display additional details for specific elements on a page."
- "Close the popover by clicking on the trigger button again, or anywhere outside of the open popover container."

Radix Primitives popover (https://www.radix-ui.com/primitives/docs/components/popover):

- "Customize side, alignment, offsets, collision handling."
- "Supports modal and non-modal modes."
- "onPointerDownOutside"

## Findings and decision

1. The popover is non-modal: it does not set `aria-modal`, does not trap focus, and the page stays usable behind it.
   Carbon's guidance that a popover shows "additional details for specific elements" is the use case here.
2. The trigger carries `aria-expanded` and `aria-controls`, following the APG disclosure contract, and toggles the panel.
   The panel is a `div role="dialog"` named by the trigger text.
3. Placement uses the placement kernel's `computePlacement`: the panel sits below the trigger and flips above when it does
   not fit. Position is `fixed` and measured from the trigger's rectangle, and it is recomputed on resize and scroll.
4. Escape closes the panel from anywhere inside it and returns focus to the trigger; this is the keyboard exit.
5. The native `popover` attribute is not used. MDN says it lets a popover "appear above all other elements in the top
   layer", but caniuse shows support from Chrome 116, Safari 17.0 and Firefox 125 (see Browser notes), so the kernel-based
   panel covers older engines with the same behaviour.
6. Empty content shows "Nothing to show yet."; loading and error replace the content with a status or alert; a disabled
   trigger cannot open the panel.

## Keyboard and ARIA contract (APG disclosure, adapted)

- Enter or Space on the trigger toggles the panel (native button behaviour).
- Escape closes the panel and returns focus to the trigger.
- Tab moves from the trigger into the panel because the panel follows the trigger in the DOM.
- The trigger has `aria-expanded`; the panel has role `dialog` and is named by the trigger text.

## Responsive behaviour

The root is an inline-size container named `popovers`. The panel is at most `min(20rem, 100vw - 2 * space-4)` wide and
is 24rem wide from md (640 CSS pixels). Panel spacing uses `--ds-space-3`.

## Dark-theme token mapping

The panel uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its border, `--ds-radius-md` for
its corners and `--ds-shadow-lg` for its shadow. These flip under `[data-theme="dark"]`. Contrast per token pair in dark
theme is not measured in this record.

## Browser notes

Popover support, from caniuse (https://caniuse.com/wf-popover): Chrome "✅ 116 - 158: Supported", Firefox
"✅ 125 - 161: Supported", Safari "✅ 17.0 - 27.1: Supported". The kernel-based panel does not depend on these versions.
Container size queries are supported from Chrome 106, Safari 16.0 and Firefox 110
(https://caniuse.com/css-container-queries: "✅ 106 - 158: Supported", "✅ 16.0 - 27.1: Supported", "✅ 110 - 161:
Supported"). Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the
browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System popover (https://carbondesignsystem.com/components/popover/usage/): learned, not used.
- Radix Primitives popover (https://www.radix-ui.com/primitives/docs/components/popover): learned, not used.
- GitHub Primer dialog, used for transient content (https://primer.style/product/components/dialog/): not fetched in this
  record; the dialog record covers it.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- The panel does not close on a pointer press outside it. Carbon closes its popover "anywhere outside of the open popover
  container", and Radix exposes `onPointerDownOutside`; this preset closes on Escape and on its trigger only.
- The panel does not move focus into itself when it opens, so a keyboard user tabs into it from the trigger.
- Placement does not use CSS anchor positioning; the kernel's `supportsAnchorPositioning` check is not used.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
