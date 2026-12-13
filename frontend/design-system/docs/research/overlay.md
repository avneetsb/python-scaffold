# Research: native dialog, popover, inert and focus management, placement fallback

Bead: scaffold-rx1.1 (rs-overlay). Retrieved 2026-12-12 (web_search calls for this bead: three in the first pass, three
in this pass; within the K3 budget of 8).

## Sources and quotes

Pattern (W3C APG, retrieved in the first research pass):

- Dialog (modal) pattern, https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/: "Windows under a modal dialog are
  inert. That is, users cannot interact with content outside an active dialog window."

Browser support (caniuse, retrieved in the first research pass):

- popover, https://caniuse.com/wf-popover: Chrome supported from 116, Firefox from 125, Safari from 17.0.

Placement (Baseline grid, retrieved in the first research pass):

- anchor positioning, https://nowyoucanuse.com/grid.html: Chrome 157, Firefox 162, Safari 27 (Baseline date 2026-12-08).
  caniuse, https://caniuse.com/css-anchor-positioning, shows Chrome partial support for 125 to 162.

Comparable design systems (this pass):

- Material 3 dialogs, https://m3.material.io/components/dialogs/guidelines: "Dialogs disable all app functionality when
  they appear, and remain on screen until confirmed, dismissed, or a required action has been taken." Accessibility,
  https://m3.material.io/components/dialogs/accessibility: "Dialogs are purposefully interruptive. This means they
  appear in front of app content and disrupt the flow of content for people who may, for example, be using a screen
  reader".
- Carbon modal, https://www.carbondesignsystem.com/building-blocks/core/components/modal/accessibility: "Modal dialogs
  take focus on appearance, and the tab order is constrained to the modal's controls until the modal is closed by
  choosing one of the buttons with `Enter` or `Space`, or is dismissed by pressing `Esc`." Guidelines,
  https://www.carbondesignsystem.com/building-blocks/core/components/modal/guidelines: "Modals focus the user's
  attention exclusively on one task or piece of information".
- Primer dialog and overlay, https://primer.style/product/components/dialog/accessibility/: "On opening, focus should
  move to the first focusable element inside the modal, with focus locked within the modal until it's closed. The
  underlying page should be hidden from screen readers to prevent unintentional navigation." Overlay,
  https://www.primer.style/product/components/overlay/accessibility/: "When a user collapses the dialog, focus should
  return to the dialog's activating control". API, https://primer.style/product/components/dialog/: the Dialog takes a
  `returnFocusRef` prop that names the trigger button.

## Findings and decision

1. Modal behavior is one contract across the three systems and the APG: focus moves in on open, Tab stays inside, the
   page behind is inert or hidden from assistive technology, Esc dismisses, and focus returns to the trigger on close.
   The overlay kernel implements that contract in JavaScript, so it does not depend on the native dialog alone
   (rs-browser).
2. Base element: native `<dialog>` with showModal() where available (Chrome 37+, Firefox 98+ per caniuse); `popover` is
   used for non-modal overlays (Chrome 116+, Firefox 125+, Safari 17.0+). Below those versions the same kernel API falls
   back to a managed `div` with a focus trap.
3. Return focus: every overlay takes an explicit `returnFocus` target (the Primer `returnFocusRef` pattern). Without
   one, focus returns to the element that had focus when the overlay opened.
4. Placement: anchor positioning is progressive enhancement only (Baseline grid: not in Firefox until 162). The
   placement kernel positions in JavaScript on every engine; CSS anchor positioning is a later optimization behind
   `@supports`.
5. Dialogs are used sparingly (Material, Carbon). The catalog keeps modals for critical decisions and uses popovers or
   inline panels for everything else.

## Gaps (named, not closed)

- The inert-background behavior needs a per-engine test (k-xbrowser and k-a11y), because the APG wording and the
  browser implementation of `inert` may differ.
- Anchor positioning support was read from the Baseline grid and caniuse excerpts; the exact per-engine release for
  Safari 27 is as stated by that grid.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 11 of 11 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
