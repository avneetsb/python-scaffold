# Research: masked inputs (displayed versus raw value, format hint, copy and paste)

Bead: scaffold-rx1.4.3.4 (catalog component Masked Inputs). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

When to mask (learned, not used):

- USWDS input mask, https://designsystem.digital.gov/components/input-mask/: use "in fields with a specific expected
  format"; a mask "without impairing the user's ability to copy/paste or correct mistyping"; not for "a free-form
  field".
- Baymard input masking, https://baymard.com/research-articles/input-masking-form-field: a mask shows "what format the
  characters are expected to be in" before the user types, then formats the input as they type.
- Maersk input masks, https://designsystem.maersk.com/guidelines/input-masks/: a credit card is grouped "as they are on
  the physical credit card".

Displayed versus raw value (learned, not used):

- DOM Studio input masking, https://getdom.studio/blog/input-masking: "Deciding Whether to Mask or Just" asks whether
  the field has a stable structure; phone numbers with regional variation "usually benefits more from clear guidance and
  permissive validation".
- ViraStack masking, https://virastack.com/academy/forms/masking-and-regex: a mask separates a displayed value (for
  example "+49 30 12345678") from the raw value the server expects ("493012345678").

Instructions and accessibility (learned, not used):

- W3C WAI form instructions, https://www.w3.org/WAI/tutorials/forms/instructions/: instructions go "before the input
  element" so screen readers read them first; placeholder text "is usually displayed with lower color contrast".
- USWDS input mask accessibility tests, https://designsystem.digital.gov/components/input-mask/accessibility-tests/:
  screen readers must announce the field's purpose.
- Giovani Camara accessible input masking, https://giovanicamara.com/blog/accessible-input-masking/: the mask is built
  on the native HTML `pattern` attribute.

## Findings and decision

1. Use a mask only for a fixed-structure field (USWDS, DOM Studio). Phone numbers with regional variation are not
   masked; they get guidance and permissive validation.
2. Keep two values: a displayed value and a raw value sent to the server (ViraStack, DOM Studio).
3. Format hint: a visible instruction before the field (W3C), linked by `aria-describedby`.
4. The field keeps copy, paste and correction working (USWDS).
5. Build on the native `pattern` attribute so the browser still validates (Camara).

## Conflict and choice

- A mask often shows its format as placeholder text, but placeholder text is low contrast and disappears on typing
  (W3C). Choice: the format is a visible hint, not a placeholder; the placeholder is never the only instruction.

## Comparable systems surveyed (learned, not used)

- USWDS (two pages), Baymard, Maersk, DOM Studio, ViraStack, W3C WAI, Giovani Camara.

## Gaps (named, not closed)

- Caret behavior while a mask reformats is verified in the cross-engine pass (scaffold-rx1.2.16), not here.
- Locale-specific phone and card rules are out of scope for the component.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
