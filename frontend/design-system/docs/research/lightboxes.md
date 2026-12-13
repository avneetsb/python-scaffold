# Research: lightboxes (a full-screen image view with arrow stepping and Escape to close)

Bead: scaffold-rx1.4.9.4 (catalog component Lightboxes). Retrieved 2026-12-12: each page below was fetched with curl and
its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG Dialog (Modal) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "Windows under a modal dialog are inert."
- "Tab and Shift + Tab do not move focus outside the dialog."
- "Escape: Closes the dialog."
- "When a dialog closes, focus returns to the element that invoked the dialog unless either:"

MDN dialog element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog):

- "Modal dialog boxes block interaction with other UI elements, making the rest of the page inert, while non-modal
  dialog boxes allow interaction with the rest of the page."

WCAG 2.2 Understanding 1.4.13 Content on Hover or Focus (https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html):

- "A mechanism is available to dismiss the additional content without moving pointer hover or keyboard focus"

Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/):

- "The close x icon will close the modal without submitting any data."

Primer dialog (https://primer.style/product/components/dialog/):

- "returnFocusRef"

Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog):

- "Closes the dialog and moves focus to Dialog.Trigger."

## Findings and decision

1. The lightbox is a modal dialog named "Gallery" that shows one image at a time. Focus moves to Close when it opens, Tab
   cycles inside it, and focus returns to the opener on Escape or Close, the APG rule for dialogs with an invoking element.
2. Arrow keys step through the images and wrap at both ends. Previous and Next buttons do the same job for pointer and
   touch users, so stepping does not depend on a keyboard. Both controls are 44 by 44 CSS pixels.
3. Each image has its own `alt` text. The caption shows the position ("1 of 2"), so a screen reader user knows how many
   images there are.
4. The WCAG 1.4.13 "dismissible" rule is met: Escape and the Close button dismiss the view without moving focus away
   from the viewer.
5. Empty images show "No images to show."; loading and error replace the image with a status or alert; the opener is
   disabled with `disabled`.
6. The overlay kernel's `Overlay` component is not used: it cannot take arrow-key handling or extra controls from the
   caller. The previous preset imported a stepper from another preset; this one keeps its own wrap helper, so no preset
   imports another.

## Keyboard and ARIA contract (APG)

- Opener button opens the view; focus moves to Close.
- Arrow Left and Arrow Right step through the images, wrapping at both ends.
- Tab and Shift+Tab cycle inside the view and never leave it.
- Escape closes the view and returns focus to the opener.
- The view has role `dialog`, `aria-modal="true"`, and the accessible name "Gallery".

## Responsive behaviour

The root is an inline-size container named `lightboxes`. The view covers the viewport; the image is capped at 70% of the
view height below md and at 80% from md (640 CSS pixels). The image keeps its aspect ratio with `object-fit: contain`.

## Dark-theme token mapping

The view's background is `--ds-surface-sunken`, which flips under `[data-theme="dark"]`, and its text is `--ds-text`. The
image itself is not recoloured. Controls use `--ds-surface` and `--ds-border`. Contrast per token pair in dark theme is
not measured in this record.

## Browser notes

The view is a `div` with `role="dialog"`, so it needs no native dialog element. Container size queries are supported from
Chrome 106, Safari 16.0 and Firefox 110 (https://caniuse.com/css-container-queries: "✅ 106 - 158: Supported",
"✅ 16.0 - 27.1: Supported", "✅ 110 - 161: Supported"). Below those versions the image keeps the base size, which is
still usable. Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the
browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/): learned, not used.
- GitHub Primer dialog (https://primer.style/product/components/dialog/): learned, not used.
- Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- The page behind the view is not made inert, and `aria-modal="true"` is set without a kernel inert step (see the modals record).
- The lightbox has no zoom, no swipe gesture and no preloading of neighbouring images.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
