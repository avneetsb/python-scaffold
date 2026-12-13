# Research: indeterminate tri-state checkboxes (native indeterminate property, aria-checked mixed, parent from children)

Bead: scaffold-rx1.4.4.2 (catalog component Indeterminate Tri-State Checkboxes). Retrieved 2026-12-12 with web_search
(three queries), within the K3 budget.

## Sources and quotes

Pattern (learned, not used):

- W3C APG checkbox pattern, https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/: tri-state checkboxes "allow an
  additional third state known as partially checked"; the installer example "a single tri-state checkbox ... control[s]
  the state of an entire group".
- W3C APG mixed-state example, https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/examples/checkbox-mixed/: the example
  is "illustrative", and "Testing code based on this example with assistive technologies is essential" because of
  support gaps.
- Deque checkbox tri-state, https://dequeuniversity.com/library/aria/checkbox-tri: "A tri-state checkbox can be checked,
  not checked, or partially checked"; the parent is checked when all children are, partially checked when some are;
  markup uses `aria-checked="mixed"` inside a `fieldset`.

Native property and accessibility (learned, not used):

- MDN HTMLInputElement indeterminate, https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/indeterminate:
  the state is set through the DOM property (there is no HTML attribute); "a 'select all/deselect all' checkbox may be
  in the indeterminate state when some but not all".
- MDN checkbox, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox: the checkbox
  element has a `switch` attribute for on/off appearance; the indeterminate state is not an attribute.
- Adrian Roselli check-all controls, https://adrianroselli.com/2024/03/check-all-expand-all-controls.html: WCAG 4.1.2
  requires the bulk control's state to be conveyed programmatically; "a simple on/off won't do".
- The Enable Project checkboxes, https://www.useragentman.com/enable/checkbox.php: "There is a third possible state:
  indeterminate"; the most common use is a parent of child checkboxes.

## Findings and decision

1. Parent checked when all children are checked; partially checked (indeterminate) when some are; unchecked when none
   (Deque, Enable).
2. Native path: an `input type="checkbox"` whose `indeterminate` property is set from script (MDN). It is preferred over
   ARIA `aria-checked="mixed"` because the APG example itself warns of support gaps; the ARIA form is the fallback when
   a native input cannot be used.
3. The state is programmatic (WCAG 4.1.2, Roselli), so a screen reader announces it.
4. A group sits in a `fieldset` with a visible `legend` (Deque).

## Conflict and choice

- APG shows `role="checkbox"` with `aria-checked="mixed"` on a generic element; the native input with the
  `indeterminate` property avoids custom widget gaps. Choice: native input with the `indeterminate` property set in an
  effect; the `aria-checked="mixed"` route is not shipped.

## Comparable systems surveyed (learned, not used)

- W3C APG (two pages), Deque University, MDN (two pages), Adrian Roselli, The Enable Project.

## Gaps (named, not closed)

- The announced wording of the indeterminate state differs by screen reader; verified in the cross-engine pass
  (scaffold-rx1.2.16), not here.
- The preset is a single parent with children; deeper trees are out of scope.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
