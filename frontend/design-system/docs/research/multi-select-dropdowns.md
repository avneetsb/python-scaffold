# Research: multi-select dropdowns (aria-multiselectable, focus separate from selection, count in trigger, threshold)

Bead: scaffold-rx1.4.6.4 (catalog component Multi-select Dropdowns). Retrieved 2026-12-12 with web_search (three
queries), within the K3 budget.

## Sources and quotes

Listbox and selection model (learned, not used):

- W3C APG listbox pattern, https://www.w3.org/WAI/ARIA/apg/patterns/listbox/: "one that allows multiple options to be
  selected is a multi-select listbox"; when focus lands on a multi-select listbox "focus is set on the first option in
  the list that is selected".
- W3C APG rearrangeable listbox example,
  https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/: `aria-multiselectable="true"` "tells
  assistive technologies that the list supports multiple selection"; the default is false.
- accessibility.build listbox guide, https://accessibility.build/guides/accessible-listbox: "focus and selection are now
  separate"; Space toggles the focused option; "Every selectable option gets an explicit `true` or `false`".

Count, search and use (learned, not used):

- Vercel Geist multi select, https://vercel.com/geist/multi-select: "Show the selected count in the trigger
  (`3 regions selected`); show the single name when only one is picked"; each row checkbox "needs an `aria-label` that
  names the item".
- Pharos multiselect dropdown, https://pharos.jstor.org/components/multiselect-dropdown: use for "more than one item in
  a long list"; "Don't use a multiselect dropdown to implement search functionality"; "Don't use a multiselect dropdown
  when selecting only one option".
- Visa multiselect, https://design.visa.com/components/multiselect/usage/: a label, an inline message, a chevron and a
  text input; "combines an input field and multiselect listbox".
- Maersk multi-select, https://designsystem.maersk.com/components/multi-select/: "Use Checkboxes if there are six o[r
  fewer options]"; the options popover has the trigger's width.
- Helsinki select, https://hds.hel.fi/components/select/: multiselect suits a
  list of about 7 to 15 items; for longer lists, add a filtering function. The
  page is client-rendered and was not readable from this session, so this is a
  paraphrase, not a quote.

## Findings and decision

1. A multi-select listbox has `aria-multiselectable="true"`, focus moves without changing selection, and Space toggles
   (APG, accessibility.build).
2. Every option has an explicit `aria-selected` true or false (accessibility.build).
3. The trigger shows the count ("3 selected") or the single name (Geist).
4. Checkboxes for six or fewer options (Maersk); a multi-select dropdown for seven to fifteen (Helsinki); a filter above
   fifteen.
5. Not used to implement search (Pharos), which belongs to the combo box record.

## Conflict and choice

- Checkbox list (Maersk) versus multi-select listbox (APG, Helsinki): both are valid above six options; the listbox
  saves space. Choice: the listbox with `aria-multiselectable` for seven or more options, and checkboxes below.

## Comparable systems surveyed (learned, not used)

- W3C APG (two pages), accessibility.build, Vercel Geist, Pharos JSTOR, Visa, Maersk, Helsinki Design System.

## Gaps (named, not closed)

- A filter inside the multi-select is the combo-box record's concern and is not shipped here.
- Screen-reader reading of the count in the trigger is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
