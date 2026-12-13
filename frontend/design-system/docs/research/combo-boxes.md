# Research: combo boxes (APG combobox, select-only versus editable, aria-autocomplete, threshold versus select)

Bead: scaffold-rx1.4.6.3 (catalog component Combo Boxes). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Pattern (learned, not used):

- W3C APG combobox pattern, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/: a combobox "is an input widget that has
  an associated popup. The popup enables users to choose a value"; an optional Open button "indicates availability of
  the popup".
- W3C APG select-only combobox, same page: a text input that does not allow typing is "select-only"; "an HTML `select`
  element with `size="1"`" is presented as a combobox to some assistive technologies.
- W3C APG editable combobox with list autocomplete,
  https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/: "This is an illustrative
  example"; testing with assistive technology is essential.
- W3C ARIA 1.2 practices,
  https://www.w3.org/TR/2021/NOTE-wai-aria-practices-1.2-20211129/examples/combobox/combobox-autocomplete-both.html:
  `aria-autocomplete="both"` shows an inline completion and a list.
- MDN ARIA combobox role, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/combobox_role:
  `aria-autocomplete` takes `inline`, `list`, or `both`.

Threshold and effort (learned, not used):

- 02ui combobox, https://02ui.com/components/combobox/: the page says a select suits a list "usually under 15 options";
  "fewer than 7 options" use radio buttons or checkboxes.
- Visa combobox, https://design.visa.com/components/combobox/usage/: a combobox "combines an input field and
  single-select listbox to ensure users can find and select an option quickly".
- 02UI combobox, https://02ui.com/components/combobox/: a combobox "is a select with a search box welded to the front of
  it"; it is "the harder of the two to build correctly".

## Findings and decision

1. Editable combobox per APG: a text input, a listbox popup, `aria-autocomplete="list"` for a filtered list (APG, MDN).
2. Select-only (`select` with `size="1"`) when typing is not needed (APG).
3. Threshold: a combobox for more than fifteen options; a native select for seven to fifteen; radio or checkbox below
   seven (Helsinki, USWDS from the select research).
4. The popup is a listbox; options are filtered as the user types (APG).
5. A custom combobox is costly to build correctly (02UI); the native select is preferred where it fits.

## Conflict and choice

- A native `select` (CSS-Tricks, USWDS) versus a custom editable combobox (APG, Visa) for more than fifteen options: the
  combobox is required there, because a native select cannot filter. Choice: the preset follows the APG editable
  combobox for large lists; the native select stays for the 7 to 15 range.

## Comparable systems surveyed (learned, not used)

- W3C APG (three pages), W3C ARIA 1.2 practices, MDN, Helsinki Design System, Visa Product Design System, 02UI.

## Gaps (named, not closed)

- Virtualized long lists are out of scope; the preset takes a short local list.
- Screen-reader announcement of filtered counts is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
