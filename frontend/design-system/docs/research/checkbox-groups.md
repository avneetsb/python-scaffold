# Research: checkbox groups (fieldset and legend, group-level error, vertical layout, select all)

Bead: scaffold-rx1.4.4.3 (catalog component Checkbox Groups). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Group and announcement (learned, not used):

- Turas checkbox group, https://www.turasdesignsystem.nhs.scot/form-components/checkbox-group/: screen readers "announce
  the question, each option and which option is selected"; "error messages are announced by screen readers and
  associated with the checkbox group".
- Client-Side Form radio and checkbox errors,
  https://www.client-side-form.com/accessibility-and-error-ux/aria-live-regions-for-form-errors/accessible-errors-for-radio-and-checkbox-groups/:
  a `fieldset` with `legend` names the group; `aria-describedby` on the `fieldset` "adds a description to the group";
  support "is good in current NVDA, JAWS and VoiceOver, but not universal", so the error should also be reachable
  another way.
- Cloud Four checkbox group validation,
  https://cloudfour.com/thinks/progressively-enhanced-form-validation-part-3-validating-a-checkbox-group/: for a group,
  "associate the error message with the group as a whole", for example by injecting it into the `legend`, rather than
  per input.

Layout and wording (learned, not used):

- Visa checkbox, https://design.visa.com/components/checkbox/usage/: a group label is required; checkboxes are for
  independent choices, radio buttons for one choice.
- University of Helsinki checkbox, https://designsystem.helsinki.fi/2de013a32/p/556cc3-checkbox: vertical is the
  default; horizontal suited to short, simple option sets (paraphrase; the cited page was not readable); an "invalid group" state shows group-level errors.
- NN/G checkboxes vs radio buttons, https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/: "Visually present
  groups of choices as groups"; use subheads for long lists.
- UX Stack Exchange,
  advise mixing control types"; show the user when zero selected is invalid.
- Open Components checkbox group UX, https://opencomponents.dev/docs/components/checkbox-group/ux: a select-all box
  shows "checked when every option is, unchecked when none is, and mixed"; a screen reader announces "mixed".

## Findings and decision

1. A `fieldset` with a visible `legend` names the group and is read first (Turas, Client-Side Form).
2. Error: group-level text, linked to the `fieldset` with `aria-describedby`, and also shown visibly in the group. The
   legend stays the name (Cloud Four, Client-Side Form).
3. Vertical layout by default; horizontal only for short, simple sets (Helsinki).
4. Options are independent checkboxes; a single choice is a radio group (Visa, NN/G).
5. Select-all is the tri-state box in scaffold-rx1.4.4.2 (Open Components).

## Conflict and choice

- Cloud Four injects the error into the legend; Client-Side Form uses `aria-describedby` on the fieldset. Choice: both
  are avoided in favor of a visible error paragraph linked by `aria-describedby` on the fieldset, which the research
  says is reliable in current screen readers, plus the visible text for those that do not read descriptions. The legend
  is never changed to carry the error, so the group name stays stable.

## Comparable systems surveyed (learned, not used)

- Turas Design System, Client-Side Form, Cloud Four, Visa Product Design System, University of Helsinki, NN/G, UX Stack
  Exchange, Open Components.

## Gaps (named, not closed)

- Screen-reader reading of descriptions on fieldset entry varies; verified in the cross-engine pass (scaffold-rx1.2.16),
  not here.
- Long-list subheading layout is left to the caller.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
