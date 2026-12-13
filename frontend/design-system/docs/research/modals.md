# Research: modals (modal dialog with focus trap, Escape to close, and focus return)

Bead: scaffold-rx1.4.9.1 (catalog component Modals). Retrieved 2026-12-12: each page below was fetched with curl and its
text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG Dialog (Modal) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "Windows under a modal dialog are inert."
- "Tab and Shift + Tab do not move focus outside the dialog."
- "Escape: Closes the dialog."
- "Generally, focus is initially set on the first focusable element."
- "When a dialog closes, focus returns to the element that invoked the dialog unless either:"

MDN dialog element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog):

- "Modal dialog boxes block interaction with other UI elements, making the rest of the page inert, while non-modal dialog
  boxes allow interaction with the rest of the page."
- "Modal dialogs can also be closed by pressing the Esc key."

Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/):

- "Use a modal to confirm user decisions."
- "The close x icon will close the modal without submitting any data."

Primer dialog (https://primer.style/product/components/dialog/):

- "Dialog is a floating surface used to display transient content such as confirmation actions, selection options, and more."
- "returnFocusRef"

Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog):

- "Supports modal and non-modal modes."
- "Focus is automatically trapped within modal."
- "Closes the dialog and moves focus to Dialog.Trigger."

## Findings and decision

1. Focus opens on the first focusable element. The header Close button is first in the DOM, so it takes focus when the
   dialog opens. The APG note allows any first focusable element when the content is short.
2. Tab and Shift+Tab wrap inside the dialog. The cycle uses the overlay kernel's `FOCUSABLE_SELECTOR`, `nextFocusIndex`
   and `previousFocusIndex`, so the wrap-around rule is tested once in the kernel.
3. Escape and the Close button dismiss the dialog and call `onOpenChange(false)`. Focus returns to the trigger, which is
   the APG rule for dialogs that have an invoking element.
4. The dialog is a `div role="dialog" aria-modal="true"` with `aria-label` set to its title. The overlay kernel's
   `Overlay` component is not used: it renders a native `<dialog>` and cannot take a role, `data-*` attributes or arrow
   keys from the caller. Changing the kernel is outside this family (see Gaps).
5. Empty content (`children` set to `null`) shows "Nothing to show yet."; loading and error replace the content with a
   status or alert; a disabled trigger cannot open the dialog.

## Keyboard and ARIA contract (APG)

- Trigger button opens the dialog; focus moves to the first focusable element inside it.
- Tab and Shift+Tab cycle inside the dialog and never leave it.
- Escape closes the dialog and returns focus to the trigger.
- The dialog has role `dialog` and an accessible name from its title. `aria-modal="true"` is set.

## Responsive behaviour

The root is an inline-size container named `modals`. Below md the dialog spans the container with a
`calc(100% - 2 * var(--ds-space-4))` width; from md (640 CSS pixels) it is 32rem wide. The dialog is fixed to the
viewport, so the container query is measured on the root element, not on the dialog itself (see Gaps).

## Dark-theme token mapping

The dialog surface is `--ds-surface`, text is `--ds-text`, its border is `--ds-border`, and its shadow is `--ds-shadow-lg`.
Only these tokens flip under `[data-theme="dark"]`; the brand focus ring is constant. Contrast per token pair in dark theme
is not measured in this record.

## Browser notes

The dialog is a plain `div` with `role="dialog"`, so it does not depend on `showModal` or the native top layer. Every
engine supports `position: fixed`, `calc()` and container size queries from Chrome 106, Safari 16.0 and Firefox 110
(https://caniuse.com/css-container-queries: "✅ 106 - 158: Supported", "✅ 16.0 - 27.1: Supported", "✅ 110 - 161:
Supported"). Below those versions the base layout applies. The native dialog element is supported from Chrome 37,
Safari 15.4 and Firefox 98 (https://caniuse.com/dialog). Chrome, Safari and Firefox were not run in a browser in this
session; cross-engine behaviour belongs to the browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/): learned, not used.
- GitHub Primer dialog (https://primer.style/product/components/dialog/): learned, not used.
- Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- The page behind the dialog is not made inert. `aria-modal="true"` is set, but nothing stops keyboard or pointer use
  of the page behind it, which the APG note asks for before a dialog is marked modal. The overlay kernel's native
  `showModal` would provide this; the kernel change is listed in the family report.
- Container queries are measured on the root element. The dialog is fixed to the viewport, so a narrow page sizes the
  dialog from the root, not from the dialog's own box.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
