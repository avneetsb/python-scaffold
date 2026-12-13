# Research: search bars (role=search landmark, clear button, Esc, suggestions)

Bead: scaffold-rx1.4.2.3 (catalog component Search Bars). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Structure and submit (learned, not used):

- Auric Artisan search field, https://auricartisan.com/accessibility-patterns/search-field/: the search element is a
  landmark people can jump to, and the field has "a visible label, a clear button and a real submit button"; submitting
  "keeps focus in the field and says how many results there are in a status message".
- A11yPath search field, https://a11ypath.com/patterns/search-field/: `role="search"` on the form, used "once per page
  on the primary search"; "Never use placeholder as the only label"; the clear button is hidden until the input has
  text.

Keyboard and clear (learned, not used):

- Carbon search, https://www.carbondesignsystem.com/building-blocks/core/components/search/accessibility: the field is
  in the tab order; "Enter" submits and "Esc" clears; a cancel control appears once the user starts typing.

Suggestions (learned, not used):

- W3C APG combobox, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/: a combobox is "an input widget that has an
  associated popup".
- APG editable combobox with list autocomplete,
  https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/: the pattern for suggestions
  that complete as the user types.
- W3C aria-practices issue 1903, https://github.com/w3c/aria-practices/issues/1903: a searchbox is "nothing more than a
  textbox" that some screen readers announce as a search box; it need not repeat the word "Search" in its name.

Suggestions in Material Design 3 (learned, not used):

- Material 3 search accessibility, https://m3.material.io/components/search/accessibility: "the screen reader must
  announce the change" when suggestions appear, and autocomplete results are announced.
- MD3 search accessibility (mirror), https://md3.io/components/search/accessibility/: when the view is open the field
  "keeps focus as you highlight suggestions"; Down and Up move the highlight.

## Findings and decision

1. Landmark: the bar is a `<form role="search">`, once per page (A11yPath, Auric Artisan).
2. Name: a visible or visually hidden `<label>`; the placeholder never names the field (A11yPath, Carbon).
3. Clear: a clear control, hidden until there is text; Esc clears (Carbon, A11yPath).
4. Submit: a real submit control; after submit focus stays in the field and a status message gives the result count
   (Auric Artisan).
5. Suggestions: this preset has no popup. If suggestions are added later they follow APG list autocomplete, with focus
   kept in the field and the announcement of changes (APG, MD3).

## Conflict and choice

- Arrow keys: MD3 says Down and Up move the suggestion highlight with focus kept in the field. The APG combobox pattern
  assigns the same arrow keys to the listbox popup. Choice: follow APG, because it is the normative ARIA pattern and the
  MD3 text describes a docked view with a Material popup. The conflict is recorded; the suggestions path is not shipped
  here.

## Comparable systems surveyed (learned, not used)

- Auric Artisan, A11yPath, Carbon Design System (IBM), W3C APG, W3C aria-practices issues, Material Design 3 (two
  pages).

## Gaps (named, not closed)

- The live-announcement wording for result counts is not verified against a screen reader here; verification belongs to
  scaffold-rx1.2.16.
- Suggestion popups are out of scope for this preset and are not shipped.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
