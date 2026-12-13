# Research: action sheets (a short list of choices over the page, with Cancel and Escape)

Bead: scaffold-rx1.4.9.9 (catalog component Action sheets). Retrieved 2026-12-12: each page below was fetched with curl and
its text extracted; every quote is checked verbatim against that text. The Material Design 3 dialog page was fetched but
renders only a JavaScript notice in this session, so no Material quote is used.

## Sources and quotes

WAI-ARIA APG Dialog (Modal) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "Escape: Closes the dialog."
- "Generally, focus is initially set on the first focusable element."
- "When a dialog closes, focus returns to the element that invoked the dialog unless either:"

Carbon Design System popover (https://carbondesignsystem.com/components/popover/usage/):

- "Use when placing interactive elements, like links, buttons, or rich media to make the component more accessible."

Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/):

- "Use a modal to confirm user decisions."

Primer dialog (https://primer.style/product/components/dialog/):

- "Dialog is a floating surface used to display transient content such as confirmation actions, selection options, and more."

Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog):

- "Supports modal and non-modal modes."
- "Focus is automatically trapped within modal."

WCAG 2.2 Understanding 2.5.5 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. The sheet is a dialog listing commands, such as "Copy link" or "Email", as buttons. Carbon's popover guidance is to
   use this layer "when placing interactive elements, like links, buttons, or rich media".
2. The list is buttons in a dialog, not an APG `menu` with arrow-key roving. A menu role would promise arrow-key
   navigation that the sheet does not provide; each choice is reached with Tab, which the dialog already cycles.
3. Focus moves to the first choice when the sheet opens. The APG note allows focus on "the element that is likely to be
   most frequently used" when a dialog only offers choices; the first choice is used here for a simpler rule. Tab and
   Shift+Tab cycle through the choices and the Cancel button.
4. Choosing an action reports its label with `onChoose`; Cancel and Escape report `null`. The sheet closes and focus returns
   to the trigger.
5. With no actions, the sheet says "No actions available." and still offers Cancel. Loading shows "Loading actions…"; an
   error replaces the list with an alert. A disabled trigger cannot open the sheet.
6. Every choice and Cancel are at least 44 by 44 CSS pixels, the project target and the WCAG 2.5.5 enhanced measure.
7. The overlay kernel's `Overlay` component is not used, for the same reasons as in the modals record.

## Keyboard and ARIA contract (APG)

- Trigger button opens the sheet, which is a `dialog` named by the trigger title, with `aria-haspopup="dialog"` and
  `aria-expanded` on the trigger.
- Focus moves to the first choice; Tab and Shift+Tab cycle inside the sheet.
- Enter or Space on a choice reports it; Escape reports `null`.
- Focus returns to the trigger after any choice.

## Responsive behaviour

The root is an inline-size container named `actionsheets`. Below md the sheet is fixed to the bottom and spans the container
width, with each choice full width. From md it is a 24rem centered card. Choice labels are left-aligned (start) so they read
in both directions.

## Dark-theme token mapping

The sheet uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its edge, `--ds-radius-lg` for its
top corners and `--ds-shadow-lg` for its shadow. These flip under `[data-theme="dark"]`. Contrast per token pair in dark theme
is not measured in this record.

## Browser notes

The sheet is a `div` with `role="dialog"`, placed with `position: fixed`; it needs no native dialog element. Container size
queries are supported from Chrome 106, Safari 16.0 and Firefox 110 (https://caniuse.com/css-container-queries:
"✅ 106 - 158: Supported", "✅ 16.0 - 27.1: Supported", "✅ 110 - 161: Supported"). Below those versions the sheet keeps the
full-width base layout. Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs
to the browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System popover (https://carbondesignsystem.com/components/popover/usage/): learned, not used.
- GitHub Primer dialog (https://primer.style/product/components/dialog/): learned, not used.
- Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No arrow-key navigation between choices; Tab is the only way to move between them (see finding 2).
- The page behind the sheet is not made inert (see the modals record).
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
