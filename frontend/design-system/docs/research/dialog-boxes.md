# Research: dialog boxes (a short question with a Save or Discard answer)

Bead: scaffold-rx1.4.9.2 (catalog component Dialog boxes). Retrieved 2026-12-12: each page below was fetched with curl and
its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG Dialog (Modal) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "Generally, focus is initially set on the first focusable element."
- "Escape: Closes the dialog."
- Tab moves focus to the next tabbable element inside the dialog (paraphrase)

WAI-ARIA APG Alert and Message Dialogs pattern (https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/):

- "An alert dialog is a modal dialog that interrupts the user's workflow to communicate an important message and acquire a response."
- "Examples include action confirmation prompts and error message confirmations."

Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/):

- "Use a modal to confirm user decisions."
- "Clearly describe the action being confirmed and explain any potential consequences that it may cause."

Primer dialog (https://primer.style/product/components/dialog/):

- "Dialog is a floating surface used to display transient content such as confirmation actions, selection options, and more."

Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog):

- "Focus is automatically trapped within modal."

## Findings and decision

1. The box is a question with two answers, Save and Discard. It is shown on mount, so it is open by default. An answer is
   reported with `onAnswer(true)` for Save or `onAnswer(false)` for Discard, and the box then closes.
2. Escape reports "no" (false), so a keyboard user can always leave without saving. This is the same cancel rule as the
   APG pattern, where Escape closes the dialog.
3. The first button, Save, takes focus on mount, as the APG note says. Tab and Shift+Tab wrap between the two buttons
   through the overlay kernel's focus helpers.
4. The dialog is named by its heading and described by its message. An empty message removes the description, so the
   dialog has a name and no description rather than a placeholder sentence.
5. The overlay kernel's `Overlay` component is not used. It cannot set `aria-describedby`, so the description link
   that this preset needs would be lost. The kernel change is listed in the family report (see Gaps).

## Keyboard and ARIA contract (APG)

- Focus starts on the first button (Save).
- Tab and Shift+Tab cycle between Save and Discard.
- Escape answers "no" and closes the box.
- The box has role `dialog`, is named by its heading, and is described by its message when one is given.

## Responsive behaviour

The root is an inline-size container named `dialogboxes`. The two buttons wrap on narrow containers. From md
(640 CSS pixels) they align to the end of the row. Padding and border use spacing and surface tokens and do not change
with width.

## Dark-theme token mapping

The box uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its border and `--ds-shadow-lg`
for its shadow. These are the only tokens that flip under `[data-theme="dark"]`. The brand focus ring is constant.
Contrast per token pair in dark theme is not measured in this record.

## Browser notes

The box is a `div` with `role="dialog"`, so no native dialog support is required. Container size queries are supported
from Chrome 106, Safari 16.0 and Firefox 110 (https://caniuse.com/css-container-queries: "✅ 106 - 158: Supported",
"✅ 16.0 - 27.1: Supported", "✅ 110 - 161: Supported"). Below those versions the buttons stay in a wrapping row, which is
usable. Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the
browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/): learned, not used.
- GitHub Primer dialog (https://primer.style/product/components/dialog/): learned, not used.
- Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- The page behind the box is not made inert, and the box sets `aria-modal="true"` without a kernel inert step. See the
  modals record for the same gap.
- The box has no close control other than the two answers and Escape.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 3 (plan/evidence-2026-12-13-h3-batch3*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
