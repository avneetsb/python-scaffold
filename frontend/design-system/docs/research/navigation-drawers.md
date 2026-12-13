# Research: navigation drawers (a panel of destinations that slides in, opened and closed from one button)

Bead: scaffold-rx1.4.7.8 (catalog component Navigation drawers). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG modal dialog pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):

- "Escape : Closes the dialog."
- "Windows under a modal dialog are inert."

NN/g mobile navigation primer (https://www.nngroup.com/articles/mobile-navigation-patterns/):

- "Mobile navigation must be discoverable, accessible, and take little screen space."

NN/g hamburger menus study (https://www.nngroup.com/articles/hamburger-menus/):

- "Hidden navigation is less discoverable than visible or partially visible navigation."

MDN nav element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav):

- "The <nav> HTML element represents a section of a page whose purpose is to provide navigation links"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

WCAG 2.2 Focus Visible (https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html):

- "Ensure each item receiving focus has a visible indicator."

## Findings and decision

1. The drawer is a modal dialog while open. It uses the overlay kernel, so focus moves inside, Tab stays inside, Escape closes
   it and focus returns to the trigger. The APG dialog pattern requires the Escape close and the inert background.
2. The drawer's links sit in a navigation landmark (`<nav>`), so assistive technology can jump to the destinations.
3. Every destination and the trigger are buttons of at least 44 by 44 CSS pixels, as the enhanced target-size criterion
   asks for pointer inputs.
4. Closed, the drawer renders no destinations. The DOM holds only the trigger, so a closed drawer is not read out.
5. Empty, loading and error states are announced: empty says "No destinations.", loading and error use `role="status"`
   and `role="alert"` as the research on status messages in the component family requires.

## Keyboard contract (APG modal dialog)

- Enter or Space on the trigger opens the drawer and moves focus to the first destination.
- Tab and Shift+Tab cycle inside the drawer only.
- Escape closes the drawer and returns focus to the trigger.
- Activating a destination reports it through `onSelect` and closes the drawer, which returns focus to the trigger.

## Responsive behaviour

Root is an inline-size container named `navdrawers`. From md the destination padding grows; the drawer keeps its
modal behaviour at every width. The trigger and destinations keep 44 by 44 CSS pixel targets at all widths.

## Dark-theme token mapping

Surfaces and text use `--ds-surface` and `--ds-text`; borders use `--ds-border`. Brand and semantic hues stay constant,
so the focus ring and error text keep their hue in dark theme. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). The `<dialog>` element behind the
overlay kernel falls back to the `open` attribute where `showModal` is missing. Chrome, Safari and Firefox were not run in
a browser in this session; cross-engine behaviour belongs to the scaffold-rx1.2.16 pass.

## Comparable systems surveyed

- GOV.UK Design System skip link and navigation patterns (https://design-system.service.gov.uk/components/skip-link/): learned, not used.
- Carbon Design System link component (https://carbondesignsystem.com/components/link/usage/): learned, not used.
- Radix Primitives navigation menu (https://www.radix-ui.com/primitives/docs/components/navigation-menu): learned, not used.
- Primer action menu (https://primer.style/product/components/action-menu/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Use the overlay kernel for the open drawer. A drawer that covers content needs the inert background and focus return
that the kernel already provides, so a second dialog implementation is not written.

## Gaps (named, not closed)

- Swipe-to-open gestures are not implemented; the trigger is the only opener.
- A persistent (non-modal) side rail is a different component (collapsible navigation rails) and is not covered here.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 11 of 11 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
