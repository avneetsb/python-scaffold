# Research: autocomplete inputs (APG list autocomplete, free text versus pick, autocomplete tokens)

Bead: scaffold-rx1.4.3.1 (catalog component Autocomplete Inputs). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Pattern (learned, not used):

- W3C APG editable combobox with list autocomplete,
  https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/: "If the user types one or more
  characters ... a listbox popup appears containing the matching names"; manual selection.
- Perpendicular Angel autocomplete, https://accessibility.perpendicularangel.com/tests-by-component/autocomplete/: an
  autocomplete "only allows the user to select one item" and is "a variant of ... an editable Combobox".
- W3C Understanding 3.2.1 On Focus, https://w3c.github.io/wcag/understanding/on-focus: focus must not "initiate a change
  of context".

Behavior (learned, not used):

- vocab.design typeahead, https://vocab.design/typeahead: "Typeahead is a behaviour, not a control"; each keystroke
  re-runs the lookup.
- Bugwise autocomplete, https://bugwise.kairoom.dev/components/autocomplete/: decide whether the user must pick from the
  list or may type free text; a server search "is slow, can fail, and answers in an unpredictable order".
- UL Design System typeahead, https://designsystem.ul.com/patterns/typeahead/: "Keep the list of results short and
  manageable"; group results where applicable.

Tokens (learned, not used):

- MDN autocomplete attribute, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete: the
  value is `off`, `on`, or "an ordered list of space-separated tokens" that is a hint to the user agent.
- Chrome modern web guidance, https://developer.chrome.com/docs/modern-web-guidance/guides/forms/autofill-address-form:
  a single textarea for the street address handles international formats that "split inputs can't accommodate".
- web.dev address forms, https://web.dev/learn/forms/address: tokens `name`, `street-address`, `postal-code`, `country`
  help users re-enter an address.

## Findings and decision

1. Pattern: the APG list autocomplete with manual selection (APG); the popup is a listbox and focus stays in the field.
2. Pick versus free text: a field with an id behind it must be picked from the list; a free-text field accepts any value
   (Bugwise). The component takes a mode.
3. Focus: focus alone never selects or submits a value (3.2.1).
4. List: short and grouped; the matches are the only items (UL).
5. Tokens: a valid autocomplete token from the MDN list, not `off` (MDN, web.dev).

## Conflict and choice

- `autocomplete="off"` is common in autocomplete widgets, but the MDN and web.dev guidance is to give a valid token so
  browser autofill works. Choice: use a token where the field has a standard meaning and `off` only for search queries,
  which have no standard token.

## Comparable systems surveyed (learned, not used)

- W3C APG, Perpendicular Angel, W3C WCAG (on-focus), vocab.design, Bugwise, UL Design System, MDN, Chrome, web.dev.

## Gaps (named, not closed)

- The server-search latency and failure states are out of scope for the preset; the preset takes a local list.
- Screen-reader announcements of result counts are verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
