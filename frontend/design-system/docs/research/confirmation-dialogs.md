# Research: confirmation dialogs (a destructive-step prompt with Cancel as the safe choice)

Bead: scaffold-rx1.4.9.3 (catalog component Confirmation dialogs). Retrieved 2026-12-12: each page below was fetched with
curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG Alert and Message Dialogs pattern (https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/):

- "An alert dialog is a modal dialog that interrupts the user's workflow to communicate an important message and acquire a response."
- "Examples include action confirmation prompts and error message confirmations."
- "The element with role alertdialog has a value set for aria-describedby that refers to the element containing the alert message."
- "So, mark a dialog modal only when both:"

WAI-ARIA APG Dialog (Modal) pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "If a dialog contains the final step in a process that is not easily reversible, such as deleting data or completing a
  financial transaction, it may be advisable to set focus on the least destructive action, especially if undoing the
  action is difficult or impossible."
- "The Alert Dialog Pattern is often employed in such circumstances."

Carbon Design System modal (https://carbondesignsystem.com/components/modal/usage/):

- "Use a modal to confirm user decisions."
- "If the action is destructive or irreversible, then use a transactional danger modal."

Primer dialog (https://primer.style/product/components/dialog/):

- "Dialog is a floating surface used to display transient content such as confirmation actions, selection options, and more."

Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog):

- "Focus is automatically trapped within modal."

## Findings and decision

1. The dialog has role `alertdialog`, because it asks for a response to an important action. APG names the alert
   dialog for "action confirmation prompts".
2. Focus starts on Cancel, the least destructive action, as the APG dialog note advises for a final step that is hard to
   reverse, such as deleting data.
3. Escape and Cancel both report `false`; the confirm button reports `true`. Focus returns to the trigger after either
   answer.
4. The dialog is named by its question. APG's alert-dialog pattern says the message is described by `aria-describedby`;
   this preset has no separate title, so the question names the dialog and no description is given (see Gaps).
5. Loading disables the confirm button and announces "Working…"; an error is shown as an alert; the trigger is disabled
   with `disabled`. An empty question is replaced by "Nothing to confirm." so the dialog is never unnamed.
6. The overlay kernel's `Overlay` component is not used: it renders a native `<dialog>` with an implicit `dialog` role,
   and cannot set `alertdialog` (see Gaps).

## Keyboard and ARIA contract (APG)

- Trigger button opens the alert dialog; focus moves to Cancel.
- Tab and Shift+Tab cycle inside the dialog.
- Escape cancels (reports `false`) and returns focus to the trigger.
- The dialog has role `alertdialog`, `aria-modal="true"`, and an accessible name from its question.

## Responsive behaviour

The root is an inline-size container named `confirmationdialogs`. The two buttons wrap on narrow containers. From md
(640 CSS pixels) they align to the end of the row. Spacing and border use tokens and do not change with width.

## Dark-theme token mapping

The dialog uses `--ds-surface` for its background, `--ds-text` for text, `--ds-border` for its border and `--ds-shadow-lg`
for its shadow; these flip under `[data-theme="dark"]`. The danger hue is not used on the confirm button, so the destructive
meaning comes from the label, not from colour alone. Contrast per token pair in dark theme is not measured in this record.

## Browser notes

The dialog is a `div` with `role="alertdialog"`, so it needs no native dialog element. Container size queries are supported
from Chrome 106, Safari 16.0 and Firefox 110 (https://caniuse.com/css-container-queries: "✅ 106 - 158: Supported",
"✅ 16.0 - 27.1: Supported", "✅ 110 - 161: Supported"). Chrome, Safari and Firefox were not run in a browser in this
session; cross-engine behaviour belongs to the browser pass in plan section 4 (D6).

## Comparable systems surveyed

- Carbon Design System modal, transactional danger variant (https://carbondesignsystem.com/components/modal/usage/): learned, not used.
- GitHub Primer dialog (https://primer.style/product/components/dialog/): learned, not used.
- Radix Primitives dialog (https://www.radix-ui.com/primitives/docs/components/dialog): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- The dialog has no separate title and no `aria-describedby`; the question names it. APG's alert-dialog pattern
  describes the alert message through `aria-describedby`, which this preset does not give.
- The page behind the dialog is not made inert. `aria-modal="true"` is set without a kernel inert step (see the modals record).
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 3 (plan/evidence-2026-12-13-h3-batch3*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
