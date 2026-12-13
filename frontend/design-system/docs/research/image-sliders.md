# Research: image sliders (one picture at a time, previous and next that wrap, text position, disabled, empty, loading and error states)

Bead: scaffold-rx1.4.17.5 (catalog component Image sliders). Retrieved 2026-12-12 by full page reads of the W3C ARIA
Authoring Practices carousel pattern, the W3C WAI carousel functionality tutorial and the NN/g carousel usability
article, with the Fluent 2 carousel page for the image gallery layout and the WCAG 2.2 target size page.

## Sources and quotes

W3C APG carousel pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/carousel/):

- "Typically, one slide is displayed at a time, and users can activate a next or previous slide control that hides the
  current slide and "rotates" the next or previous slide into view."
- "While a slide may contain any type of content, image carousels where each slide contains nothing more than a single
  image are common."
- "If unique names that identify the slide content are not available, a number and set size can serve as a meaningful
  alternative, e.g., "3 of 10"."

W3C WAI carousel functionality tutorial (read in full, 2026-12-12, https://www.w3.org/WAI/tutorials/carousels/functionality/):

- "Use a WAI-ARIA live region to inform screen reader users what item is currently shown."
- "do not move keyboard focus when the previous or next buttons are used; moving the focus makes it harder for users to
  browse back and forth between the slides."

Fluent 2 carousel (read in part, 2026-12-12, https://fluent2.microsoft.design/components/web/react/core/carousel/usage):

- "Setting the Nav Type to Image Gallery replaces the steps with image thumbnails."
- "Use the image gallery layout for displaying a collection of images or videos. This type of carousel allows users to
  browse through visual content seamlessly."

NN/g carousel usability (read in full, 2026-12-12, https://www.nngroup.com/articles/designing-effective-carousels/):

- "You can’t count on people seeing the information in carousels on websites and intranets."
- "5. Ensure that navigation controls appear inside the carousel, not below it or separated by a fold."

WCAG 2.2 target size, enhanced (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):
"Make custom targets at least 44 by 44 pixels."

## Findings and decision

1. An image slider is an APG carousel whose slides are single pictures (APG: "image carousels where each slide contains
   nothing more than a single image are common"). The component uses the same native previous and next buttons, with
   wrap at both ends (ADR-0014).
2. Each picture has its own alt text from the caller. The default pictures are placeholder paths and are not
   decorative.
3. The position is written as visible text ("2 of 3") in a polite live region, so the position does not depend on the
   picture or on colour. This follows the APG suggestion of a number and set size when slides lack unique names.
4. Focus stays on the button after a press (WAI tutorial). Native buttons give Enter and Space.
5. Disabled uses the native `disabled` attribute on both controls.
6. Empty ("No images to show.") hides the controls; loading and error replace the picture with a status or alert.
7. Each control is at least 44 by 44 CSS pixels (WCAG 2.2 enhanced target size).
8. The picture scales to its container with `max-width: 100%` and keeps its aspect ratio.

## Keyboard and ARIA contract

- Tab and Shift+Tab move between previous, next; Enter and Space press the focused button.
- Region: `aria-label` (default "Gallery").
- Picture: `img` with the caller's `alt`.
- Position: visible text in a polite live region.

## Responsive behaviour

- Root is an inline-size container named `image-sliders`. From 640 CSS pixels (md), the picture is centred with
  automatic inline margins. Below that, the picture is left-aligned. The picture never exceeds its container width.

## Dark-theme token mapping

- The component sets no colour. The position text inherits the page text colour (`--ds-text` in both themes).
- Picture content is the caller's image and is not themed.

## Browser notes

- `img` with `max-width` and `height: auto`, native buttons, `aria-live` and `disabled` work in Chrome, Safari and
  Firefox.
- Container queries: caniuse (fetched 2026-12-12, https://caniuse.com/css-container-queries) lists size container
  queries as supported in Chrome 106 and later, Safari 16.0 and later, and Firefox 110 and later.
- The cross-engine keyboard pass is tracked under scaffold-rx1.2.16. It was not run in a browser in this session.

## Comparable systems surveyed

- Fluent 2 carousel image gallery (above): thumbnails replace the steps for a collection of images.
- NN/g carousel usability (above): controls inside the carousel; users often scroll past carousels.
- W3C WAI carousel tutorial (above): native buttons, live region, focus stays put.
- W3C APG carousel (above): image carousels and the "n of N" label.

## Decision and reason

A single-picture APG carousel with a visible position and no thumbnails. Thumbnails are not built because the
component is a one-picture slider; Fluent's image gallery layout is recorded as a comparison, not a requirement.

## Gaps (named, not closed)

- No thumbnail navigation (Fluent's image gallery layout) and no auto-rotation.
- The default pictures are placeholder paths; the catalog stories pass generated pictures instead.
- Screen reader behaviour was not tested with a real assistive technology in this session.
- The focus ring relies on the browser default; no global focus style was added for these buttons.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
