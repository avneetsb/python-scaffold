# Research: watermarks (faint status text, bounded opacity, hidden from assistive technology, no pointer capture)

Bead: scaffold-rx1.4.11.4 (catalog component Watermarks). Fetched 2026-12-12 with curl; quotes checked against the fetched
text.

## Sources and quotes

Standards:

- MDN `aria-hidden`, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-hidden: "The
  aria-hidden attribute can be used to hide non-interactive content from the accessibility API."
- WCAG 1.4.3 Contrast (Minimum), https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html: "The visual presentation
  of text and images of text has a contrast ratio of at least 4.5:1, except for the following:".
- WCAG 1.4.1 Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not the only way of
  distinguishing information."

Design systems (learned, not used):

- Ant Design Watermark, https://ant.design/components/watermark: the `gap` prop is "The spacing between watermarks", and the
  `rotate` prop is "When the watermark is drawn, the rotation Angle". This is a repeating text overlay, unlike the single
  mark here.
- Carbon Tag, https://carbondesignsystem.com/components/tag/usage/: status is shown as a visible label, not as an overlay.
- Bootstrap Badge, https://getbootstrap.com/docs/5.3/components/badge/: "consider including additional context with a
  visually hidden piece of additional text" where a bare label could be misread.

## Findings and decision

1. The mark is `aria-hidden="true"` (MDN). The status it carries ("DRAFT") must also be stated in the document text for
   assistive technology; the watermark alone is not the only record. Named as a caller duty.
2. Opacity is bounded between 0.05 and 0.5 (`watermarkOpacity`): visible but never hiding content. A non-finite value uses
   0.1.
3. `pointer-events: none` and `user-select: none` keep the mark from capturing clicks or being selected with the text.
4. Empty text renders nothing, so an empty watermark does not leave a blank box.
5. The mark is one rotated line, not Ant's repeating grid: a single status is the use case, so repetition is not added.

## States

- Default, empty (no text): implemented (renders nothing).
- Loading, error, disabled, invalid: not applicable (decorative, no input, no fetch).

## Comparable systems surveyed

Ant Design (watermark), Carbon (tag), Bootstrap (badge) (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: watermark`. The mark is `--ds-text-lg` below 640 px and
`--ds-text-2xl` at `md`.

## Dark-theme token mapping

Mark colour `--ds-text`. Its visibility comes from the bounded opacity, which is the same in both themes, so a dark theme
flips the mark to a light tone with the same opacity. WCAG 1.4.3 excludes "Text or images of text that are part of an
inactive user interface component, that are pure decoration, that are not visible to anyone, or that are part of a
picture..." (https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html, fetched 2026-12-12). The mark is pure
decoration, so the bounded opacity is the control, not a contrast ratio.

## Browser notes

- `aria-hidden`, absolute positioning, `pointer-events`, `user-select` are standard in all three engines.
- Container queries: Chrome 106+, Safari 16.0+, Firefox 110+ (https://caniuse.com/css-container-queries, fetched
  2026-12-12).

## Gaps (named, not closed)

- The mark is not placed over content; the component renders its own box. Overlaying a caller's content is not implemented.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
