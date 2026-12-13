# Research: trade detail drawer (one trade's fields in a side drawer; overlay kernel; focus return)

Bead: scaffold-rx1.5.4.3 (catalog component Trade detail drawer). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text (whitespace normalized).

## Sources and quotes

- W3C APG, Modal Dialog pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): "Windows under a modal dialog are
  inert." and "Escape : Closes the dialog."
- MDN, dialog element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog): "The <dialog> HTML
  element represents a modal or non-modal dialog box or other interactive component, such as a dismissible alert,
  inspector, or subwindow."
- Atlassian, modal dialog usage (https://atlassian.design/components/modal-dialog/usage): "A modal dialog displays content
  that requires user interaction, in a layer above the page." and "Users can’t interact with the page until the dialog is
  closed."
- Primer, dialog (https://primer.style/product/components/dialog/): "Dialog is a floating surface used to display transient
  content such as confirmation actions, selection options, and more."
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not the only way of
  distinguishing information."

## Systems surveyed (learned, not used)

- Atlassian (modal dialog): a layer above the page that blocks the page until closed.
- Primer (dialog): a floating surface for transient content. The side panel was not retrieved in full, so no quote is taken
  from it.
- W3C APG (modal dialog): focus trap, Escape and focus return, which the overlay kernel implements.
- Material Design 3 side sheets were not retrieved (the page did not return text), so they are not cited.

## Findings and decision

1. The drawer is the overlay kernel: a native dialog, opened with showModal (which makes the page inert), with a focus trap,
   Escape to close and focus returned to the opener. No new overlay code is written.
2. The fields are a description list (dt and dd), so each field name is paired with its value for assistive technology.
   P&L is exact money; an open trade reads "Open", so no field is blank.
3. The trigger is a button named "View details for T-1001". With no trade the trigger is disabled and the drawer says "No
   trade selected.", so the empty state is explicit.
4. The drawer is a side drawer at the end edge: 22 rem wide, 26 rem from the md breakpoint (640 px).

## States

Default shows the first sample trade. Trade null (no selection) disables the trigger and shows "No trade selected." in the
drawer. An open trade shows "Open" for P&L. A trade with no tags shows "No tags".

## Keyboard and ARIA

Opening with the button focuses the first focusable element in the dialog (the Close button). Tab and Shift+Tab stay in the
dialog. Escape closes it and returns focus to the button. The dialog is labeled by the component label.

## Responsive behavior

The root is an inline-size container named "trade-detail-drawer". The drawer is 22 rem wide; from 640 px it is 26 rem. On a
narrow container the drawer takes the full width with max-width 100 percent.

## Dark-theme token mapping

The drawer background is --ds-surface, text is --ds-text, the edge border is --ds-border-strong and the field labels use
--ds-text-muted. The backdrop is a fixed translucent black, which is the same in both themes. Light and dark stories cover
both themes.

## Browser notes

- showModal is available in Chrome, Safari and Firefox. The kernel falls back to the open attribute where showModal is
  missing; jsdom has no showModal, so tests assert the open attribute.
- Focus return goes to the element that was focused when the drawer opened (the overlay kernel). Some engines do not focus
  a button on pointer click (Safari), so focus can fall back to the page after a pointer open. This is a kernel behavior,
  named here, and it is not changed by this preset.
- Chrome, Safari and Firefox were not run in a browser in this session.

## Gaps (named, not closed)

- The drawer shows one trade. Editing a trade from the drawer is not part of this component.
- The drawer does not follow a blotter selection; the parent sets the trade.
- Focus return on pointer click in Safari is a kernel gap (reported, not fixed here).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
