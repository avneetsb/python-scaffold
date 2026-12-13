# Research: command palettes (combobox with listbox popup, focus stays in input, virtual highlight, trigger and overlay)

Bead: scaffold-rx1.4.7.5 (catalog component Command Palettes). Retrieved 2026-12-12: one browser search (five results,
snippets only; no page read), within the K3 budget.

## Sources and quotes

Search snippets (2026-12-12, not read in full):

- allahabadi.dev command palette, https://allahabadi.dev/frontend-system-design/components/command-palette/: "A palette
  is an ARIA 1.2 combobox with a listbox popup. Focus stays in the input. The highlighted row is virtual."
- Farvist command palette anatomy, https://farvist.com/blog/command-palette-ux/: "A command palette is really five small
  things wired together: a trigger, an overlay, an input that filters, a keyboard model, and an activation."
- Ashu Choudhury accessible K-menu,
  https://ashuchoudhury.in/blog/command-palettes-done-right-building-an-accessible-k-menu-in-react: a palette "using
  ARIA combobox patterns" for production.
- GitHub frontend interview palette note,
  https://github.com/sumitsingh4411/frontend-interview-questions/blob/main/16-machine-coding/command-palette.md: "a
  keyboard-triggered overlay to search and run commands ... Fully accessible (combobox/listbox pattern)."
- W3C APG combobox pattern, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/: the combobox pattern with a listbox
  popup (snippet: accessible name distinct from value).

## Findings and decision

1. A palette is a combobox with a listbox popup (allahabadi.dev, APG): focus stays in the input.
2. The highlighted option is announced through `aria-activedescendant`, not by moving DOM focus (allahabadi.dev, APG).
3. Parts: trigger (keyboard shortcut), overlay, filtering input, keyboard model, activation (Farvist).
4. The palette opens from a shortcut and closes on Escape, returning focus to the element that was focused before it
   opened (follows the APG dialog and combobox patterns).

## Conflict and choice

- A modal dialog wrapper (common) versus a plain listbox popup inside the page: the APG combobox model is the required
  semantics; the modal overlay is a presentation choice. Choice: combobox with a listbox popup; the overlay is a
  separate container.

## Comparable systems surveyed

- allahabadi.dev, Farvist, Ashu Choudhury, GitHub interview note, W3C APG combobox (all snippets).

## Gaps (named, not closed)

- None of the five sources was read in full; the focus-return rule comes from the general APG dialog pattern, not from a
  fetched page, and needs a full read before it is claimed.
- Virtualized long command lists are out of scope.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
