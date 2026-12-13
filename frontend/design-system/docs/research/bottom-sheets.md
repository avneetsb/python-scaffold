# Research: bottom sheets (a panel that rises from the bottom edge, with a centered card from md)

Bead: scaffold-rx1.4.9.8 (catalog component Bottom sheets). Retrieved 2026-12-12: each page below was fetched with curl and
its text extracted; every quote is checked verbatim against that text. The Material Design 3 bottom-sheet page was fetched
but renders only a JavaScript notice in this session, so no Material quote is used.

## Sources and quotes

WAI-ARIA APG Dialog (Modal) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "Windows under a modal dialog are inert."
- "Escape: Closes the dialog."
- "Generally, focus is initially set on the first focusable element."
- "When a dialog closes, focus returns to the element that invoked the dialog unless either:"

Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/):

- "Use a modal to confirm user decisions."
- "The close x icon will close the modal without submitting any data."

Primer dialog (https://primer.style/product/components/dialog/):

- "Dialog is a floating surface used to display transient content such as confirmation actions, selection options, and more."

Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog):

- "Focus is automatically trapped within modal."
- "Closes the dialog and moves focus to Dialog.Trigger."

WCAG 2.2 Understanding 2.5.5 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. A bottom sheet rises from the bottom edge and is a modal dialog, named by its trigger title. Focus moves to its Close
   control when it opens; Tab cycles inside it.
2. Escape and the Close control dismiss the sheet, call `onOpenChange(false)`, and return focus to the trigger.
3. From md (640 CSS pixels) the sheet becomes a centered card, 32rem wide, a little above the bottom edge. Below md it
   spans the full width and keeps the rounded top corners. The change is made by the container query, not by the viewport.
4. Carbon's modal guidance is to use one "to confirm user decisions"; a bottom sheet holds a short set of options or a
   form, so it is used for choices that do not need a full page.
5. Empty content shows "Nothing to show yet."; loading and error replace the content with a status or alert; a disabled
   trigger cannot open the sheet.
6. The overlay kernel's `Overlay` component is not used, for the same reasons as in the modals record.

## Keyboard and ARIA contract (APG)

- Trigger button opens the sheet; focus moves to the Close control.
- Tab and Shift+Tab cycle inside the sheet.
- Escape closes the sheet and returns focus to the trigger.
- The sheet has role `dialog`, `aria-modal="true"`, and an accessible name from the trigger title.

## Responsive behaviour

The root is an inline-size container named `bottomsheets`. Below md the sheet is fixed to the bottom and spans the container
width, capped at 80% of the viewport height with vertical scroll. From md it is a 32rem centered card. Spacing uses tokens;
the 44 by 44 CSS pixel target size applies to every button.

## Dark-theme token mapping

The sheet uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its edge, `--ds-radius-lg` for its
top corners and `--ds-shadow-lg` for its shadow. These flip under `[data-theme="dark"]`. Contrast per token pair in dark theme
is not measured in this record.

## Browser notes

The sheet is a `div` with `role="dialog"`, placed with `position: fixed` and `transform` for the centered card; it needs no
native dialog element. Container size queries are supported from Chrome 106, Safari 16.0 and Firefox 110
(https://caniuse.com/css-container-queries: "✅ 106 - 158: Supported", "✅ 16.0 - 27.1: Supported", "✅ 110 - 161:
Supported"). Below those versions the sheet keeps the full-width base layout. Chrome, Safari and Firefox were not run in a
browser in this session; cross-engine behaviour belongs to the browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/): learned, not used.
- GitHub Primer dialog (https://primer.style/product/components/dialog/): learned, not used.
- Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No drag handle or drag-to-dismiss gesture; Escape and the Close control are the only dismiss paths.
- The page behind the sheet is not made inert (see the modals record).
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
