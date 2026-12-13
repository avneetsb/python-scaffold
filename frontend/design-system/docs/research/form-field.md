# Research: form field (label, description, error, aria-describedby, validation states)

Bead: scaffold-rx1.2.8 (kernel form-field.tsx). Retrieved 2026-12-12 with web_search. Calls for this record: one (three
queries), within the K3 budget of 8.

## Sources and quotes

Error identification and announcement (this pass; learned, not used):

- W3C, Understanding WCAG 3.3.1, https://www.w3.org/WAI/WCAG21/Understanding/error-identification: "If an input error is
  automatically detected, the item that is in error is identified and the error is described to the user in text."
- W3C ARIA19, https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19: the technique uses ARIA role=alert or live regions to
  identify errors.
- Chrome for Developers, https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/accessible-error-announcement:
  "Standard HTML5 validation provides visual feedback (via :invalid or :user-invalid), but it doesn't automatically synchronize
  with accessibility attributes like aria-invalid. If you use standard :invalid styling, screen readers might announce 'Invalid
  entry' the moment a user tabs into a required field".
- Deque checklist, https://dequeuniversity.com/checklists/web/form-validation-feedback: add aria-invalid="true" to the input and
  identify it with the error through "aria-describedby (widely supported) or aria-errormessage (not yet widely supported)".
- WebAIM, https://webaim.org/techniques/formvalidation/: "Alert the user to the presence of the error in an apparent and accessible
  manner."

Description and instructions (this pass; learned, not used):

- MDN aria-describedby, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby: "The
  aria-describedby attribute lists the ids of the elements that describe the object."
- MDN accessible description glossary, https://developer.mozilla.org/en-US/docs/Glossary/Accessible_description: a description adds
  context beyond the accessible name.
- W3C WAI form instructions, https://www.w3.org/WAI/tutorials/forms/instructions/: "Indicate any required and optional input, data
  formats, and other relevant information."
- W3C WAI user notification, https://www.w3.org/WAI/tutorials/forms/notifications/: each error should "Reference the label of the
  corresponding form control".

## Findings and decision

1. Association (form-field bead): the label is bound to the control by id. The description and error ids are joined into
   aria-describedby in reading order, description then error (MDN, W3C instructions).
2. Error state (form-field bead): an invalid control gets aria-invalid="true" and the error text is linked through
   aria-describedby (Deque). The error is shown as text, so color is not the only signal (W3C 3.3.1).
3. Announcement (form-field bead): the error is placed in a role="alert" region so it is announced when it appears (W3C ARIA19,
   WebAIM). The error is shown after interaction or submit, not on focus into an untouched field, which avoids the premature
   "Invalid entry" announcement the Chrome guide describes.
4. Required and format hints (form-field bead): the description carries required status and the expected format (W3C instructions).

## Comparable systems surveyed (learned, not used)

- W3C WAI tutorials and techniques, WebAIM, Chrome for Developers, Deque checklist, MDN. These are accessibility references, not design
  systems. The DoD asks for design-system comparisons; the deviation is stated here.

## Gaps (named, not closed)

- aria-errormessage is not used: the Deque source notes it is not yet widely supported.
- Screen reader output was not tested with a real assistive technology; that belongs to the cross-engine and a11y matrix (scaffold-rx1.2.16,
  scaffold-rx1.2.17).
- The exact timing of error display is specified here from the cited guidance; the component's behavior test covers wiring, not timing.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
