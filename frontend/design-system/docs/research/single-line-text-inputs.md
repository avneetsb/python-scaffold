# Research: single-line text inputs (visible label, no placeholder as label, autocomplete purpose, 16 px font)

Bead: scaffold-rx1.4.2.1 (catalog component Single-line Text Inputs). Retrieved 2026-12-12 with web_search. Calls for
this record: one (three queries), within the K3 budget of 8.

## Sources and quotes

Label and help (this pass; learned, not used):

- GOV.UK Design System text input, https://design-system.service.gov.uk/components/text-input/: "All text inputs must
  have labels, and in most cases the label should be visible." and placeholder text is not used "in place of a label".
- Spectrum Web Components textfield, https://opensource.adobe.com/spectrum-web-components/components/textfield/:
  "Placeholder text should not be used as a replacement for a label or help text." Help text "can be accessibly
  associated" with the field.
- PatternFly text input, https://www.patternfly.org/components/forms/text-input/design-guidelines/: a text input has a
  label, a help area, and errors and validation.

Purpose (this pass; learned, not used):

- W3C Understanding 1.3.5, https://www.w3.org/WAI/WCAG21/Understanding/identify-input-purpose.html: "The purpose of each
  input field collecting information about the user can be programmatically determined" when the purpose is one of the
  listed input purposes.
- W3C F107, https://www.w3.org/WAI/WCAG22/Techniques/failures/F107.html: the failure is an input that collects user
  information without a valid autocomplete value.
- MDN autocomplete, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete: the attribute
  gives "a hint to the user agent" using a list of tokens.

Mobile size (this pass; learned, not used):

- CSS-Tricks, https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/: "If the font-size of an input is 16px
  or larger, Safari on iOS will focus into the input normally" and at 15px or less the viewport zooms in.

## Findings and decision

1. Label (single-line-text-inputs refine bead): a visible label above the field, written in sentence case with no
   trailing colon, and associated by id (GOV.UK). A placeholder never stands in for the label or hint (GOV.UK,
   Spectrum).
2. Help and errors (single-line-text-inputs refine bead): help text is associated by aria-describedby; errors follow
   form-field.md (Spectrum, PatternFly).
3. Purpose (single-line-text-inputs refine bead): fields that collect personal data carry a valid autocomplete token
   from the WCAG list (1.3.5, F107, MDN).
4. Size (single-line-text-inputs refine bead): the font size is at least 16 px so iOS Safari does not zoom on focus
   (CSS-Tricks).

## Comparable systems surveyed (learned, not used)

- GOV.UK Design System (government design system), Spectrum Web Components (Adobe design system), PatternFly (Red Hat
  design system); W3C WCAG and techniques, MDN, CSS-Tricks (references). Three of the six are design systems.

## Gaps (named, not closed)

- The clear-button and password-reveal behaviors are not covered by these sources.
- The font-size rule is a mobile Safari behavior; the cross-engine check belongs to scaffold-rx1.2.16.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
