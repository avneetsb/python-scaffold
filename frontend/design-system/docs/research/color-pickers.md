# Research: color pickers (native color input, synced hex field, named swatches, contrast verdict)

Bead: scaffold-rx1.4.5.6 (catalog component Color Pickers). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Native input and labels (learned, not used):

- MDN input type color, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/color: the
  presentation "may vary substantially from one browser and/or platform to another"; it may be "a basic textual input
  that automatically validates", or a platform picker.
- MDN input element, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input: a `label` with `for`
  gives the field its accessible name.

Hex field and swatches (learned, not used):

- UX Patterns color picker, https://uxpatterns.dev/patterns/forms/color-picker: "Always display the current color value
  (hex code or name)"; "provide named color labels (e.g., 'Ocean Blue') not just hex codes"; "Support direct hex input";
  "show an inline error for malformed values".
- Auric Artisan color picker, https://auricartisan.com/accessibility-patterns/color-picker/: three native ways to set
  one color: the browser color input, a hex field that explains its format, and "preset swatches that are radio
  buttons with names"; the contrast against white and black "is written as a ratio and a verdict, not shown as a color".
- Fluent UI SwatchPicker, https://storybooks.fluentui.dev/react/?path=%2Fdocs%2Fcomponents-swatchpicker--docs: at most
  eight swatches per row; a grid layout for larger swatch sets (paraphrase; the cited page was not readable); a tooltip for each color; non-text
  contrast of at least 3:1 for an icon on a swatch.
- Fluent SwatchPicker spec,
  https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-swatch-picker/library/docs/Spec.md:
  arrow keys move across swatches; Escape returns a previewed color.

Synced hex entry (learned, not used):

- hyzer ColorInput, https://design.hyzer.sh/docs/components/color-input: a labeled native picker "paired with a synced
  hex field for exact keyboard entry"; the hex field "commits on blur or Enter"; an entry it cannot read "restores the
  current value".

## Findings and decision

1. Native `type="color"` with a visible label (MDN); the platform picker is accepted.
2. A synced hex field with its format stated, commits on blur or Enter, and restores the last good value when unreadable
   (hyzer, UX Patterns).
3. Named swatches as a radio group, with arrow-key movement (Auric, Fluent).
4. The current value is shown as text beside the swatch (UX Patterns).
5. The contrast result is a ratio and a verdict in text, not color alone (Auric).

## Conflict and choice

- A native color input (MDN) can vary by platform; a fully custom picker gives control but needs more keyboard work.
  Choice: native input plus synced hex field; the swatch set is a separate, optional radio group.

## Comparable systems surveyed (learned, not used)

- MDN (two pages), UX Patterns for Developers, Auric Artisan, Fluent UI (two pages), hyzer UI.

## Gaps (named, not closed)

- The contrast formula and the 3:1 check are implemented by the token kernel (theme.ts), not re-derived here.
- Platform color picker appearance is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
