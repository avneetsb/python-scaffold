# Research: side sheets and slide-overs (a panel that slides in from one edge over the page)

Bead: scaffold-rx1.4.9.10 (catalog component Side sheets/Slide-overs). Retrieved 2026-12-12: each page below was fetched
with curl and its text extracted; every quote is checked verbatim against that text. The Material Design 3 sheet pages
were fetched but render only a JavaScript notice in this session, so no Material quote is used.

## Sources and quotes

WAI-ARIA APG Dialog (Modal) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "Windows under a modal dialog are inert."
- "Escape: Closes the dialog."
- "Generally, focus is initially set on the first focusable element."
- "When a dialog closes, focus returns to the element that invoked the dialog unless either:"

Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/):

- "Use a modal to present critical information or request user input that's needed to complete a user's workflow."
- "The close x icon will close the modal without submitting any data."

Primer dialog (https://primer.style/product/components/dialog/):

- "Dialog is a floating surface used to display transient content such as confirmation actions, selection options, and more."
- "returnFocusRef"

Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog):

- "Supports modal and non-modal modes."
- "Focus is automatically trapped within modal."

WCAG 2.2 Understanding 2.5.5 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. A side sheet is a dialog anchored to the start or end edge of the viewport. The `side` prop chooses the edge (right by
   default, left on request), and `data-side` records it for styling and tests.
2. The sheet is a modal `aside role="dialog"`, named by its trigger title. Focus moves to its Close control when it
   opens, which is the first focusable element; Tab cycles inside the sheet.
3. Escape and the Close control dismiss the sheet and call `onOpenChange(false)`. Focus returns to the trigger, the APG
   rule for dialogs with an invoking element.
4. Carbon's guidance is that a modal is for "critical information or request user input". The sheet is therefore a
   detail or edit panel, not a notice.
5. Below md the sheet fills the container width; from md (640 CSS pixels) it is 24rem wide, anchored to its edge.
6. Empty content shows "Nothing to show yet."; loading and error replace the content with a status or alert; a
   disabled trigger cannot open the sheet.
7. The overlay kernel's `Overlay` component is not used, for the same reasons as in the modals record: it renders a native
   `<dialog>` and cannot take `data-side` or the caller's keyboard handling.

## Keyboard and ARIA contract (APG)

- Trigger button opens the sheet; focus moves to the Close control.
- Tab and Shift+Tab cycle inside the sheet.
- Escape closes the sheet and returns focus to the trigger.
- The sheet has role `dialog`, `aria-modal="true"`, and an accessible name from the trigger title.

## Responsive behaviour

The root is an inline-size container named `sidesheets`. The panel is positioned fixed to its edge, full width below md
and 24rem wide from md (640 CSS pixels). Padding uses `--ds-space-4` and the panel scrolls vertically when its content is
taller than the viewport.

## Dark-theme token mapping

The panel uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its edge border and
`--ds-shadow-lg` for its shadow. These flip under `[data-theme="dark"]`. Contrast per token pair in dark theme is not
measured in this record.

## Browser notes

The sheet is an `aside` with `role="dialog"`, placed with `position: fixed`, so it needs no native dialog element. Container
size queries are supported from Chrome 106, Safari 16.0 and Firefox 110 (https://caniuse.com/css-container-queries:
"✅ 106 - 158: Supported", "✅ 16.0 - 27.1: Supported", "✅ 110 - 161: Supported"). Below those versions the sheet keeps the
full-width base layout. Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs
to the browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/): learned, not used.
- GitHub Primer dialog (https://primer.style/product/components/dialog/): learned, not used.
- Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- The page behind the sheet is not made inert. `aria-modal="true"` is set without a kernel inert step (see the modals record).
- No resize handle or drag-to-dismiss gesture is provided.
- No Material 3 guidance is quoted, because its pages render only a JavaScript notice here; the side-sheet choice rests on
  the APG and Carbon sources above.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
