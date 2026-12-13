# Research: multi-select chips (toggle chip with aria-pressed, named remove control, group label, contrast)

Bead: scaffold-rx1.4.6.5 (catalog component Multi-select Chips). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Keyboard and roles (learned, not used):

- Material Design 3 chips accessibility, https://m3.material.io/components/chips/accessibility: "Space or Enter
  activates, selects, or deselects the focused chip"; Backspace or Delete removes the currently focused chip (paraphrase) input chips; chips
  should use a button role (paraphrase).
- APA chip pattern, https://www.apa-a11y.com/en/patterns/chip: "Interactive chips must be buttons"; the remove button is
  labeled, "aria-label="Remove ..."; "When multiple chips are grouped together, use role="group" or role="listbox" with
  an aria-label".
- Material Web chip docs, https://github.com/material-components/material-web/blob/main/docs/components/chip.md: a chip
  set takes `aria-labelledby`, and a chip may carry a more descriptive `aria-label`.

Toggle and remove (learned, not used):

- Tessina chip, https://tessinaui.com/docs/components/chip: a toggle chip "follows the WAI-ARIA Button pattern, toggle
  variant: a `<button>` with `aria-pressed` that is true while selected"; icons are decorative and hidden from assistive
  technology.
- UI Bible chip, https://ui.skylanex.com/chip: "Remove Production" names what is removed; a bare "Remove" repeated is
  "useless to a screen-reader user"; "The unselected border must reach 3:1".

Choice of control (learned, not used):

- Material Design 3 chips guidelines, https://m3.material.io/components/chips/guidelines: "To filter results, use a
  filter chip"; chips can be a good alternative to toggle buttons or checkboxes (paraphrase).

## Findings and decision

1. Each chip is a `button` with `aria-pressed` for selection (Tessina, APA); the label does not change when pressed.
2. Space and Enter toggle the focused chip; Backspace and Delete remove where removal is offered (M3).
3. A remove control has its own name ("Remove <label>") (UI Bible, APA).
4. The chip set has a group label (`aria-labelledby` or `aria-label`) (APA, Material Web).
5. The unselected border reaches 3:1 non-text contrast (UI Bible, M3).

## Conflict and choice

- Chips versus checkboxes or a dropdown for multiple choice: M3 offers chips as an alternative to toggles and checkboxes
  for filtering; a long list is better as a dropdown. Choice: chips for up to about a dozen short filter options; a
  dropdown (multi-select-dropdowns) above that.

## Comparable systems surveyed (learned, not used)

- Material Design 3 (three pages), APA chip pattern, Material Web components, Tessina UI, UI Bible.

## Gaps (named, not closed)

- The threshold of "about a dozen" is a design judgement, not a cited figure; it is marked as such.
- Removal of chips by keyboard in each engine is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
