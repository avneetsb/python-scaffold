# Research: Kanban boards (work cards in columns, moved by request)

Bead: scaffold-rx1.4.16.4 (catalog component Kanban boards). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Kanban board (https://en.wikipedia.org/wiki/Kanban_board): "Kanban boards visually depict work at various stages
  of a process using cards to represent work items and columns to represent each stage of the process." and "Cards are
  moved from left to right to show progress and to help coordinate teams performing the work."
- WCAG 2.2, 2.5.7 Dragging Movements (https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html): "All
  functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging, unless
  dragging is essential or the functionality is determined by the user agent and not modified by the author."
- WCAG 2.2, 2.5.5 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html): "The size
  of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"
- WCAG 2.2, 2.5.3 Label in Name (https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html): "The intent of this
  success criterion is to ensure that the words which visually label a component are also the words associated with the
  component programmatically."
- W3C APG, grid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/grid/): "A grid widget is a container that enables
  users to navigate the information or interactive elements it contains using directional navigation keys, such as arrow
  keys, Home, and End."

## Systems surveyed (learned, not used)

- Atlassian Design System, components (https://atlassian.design/components/)
- Carbon Design System, components (https://carbondesignsystem.com/components/overview/)
- Primer, components (https://primer.style/product/components/)
  Read for the component list and naming only: none of these pages gave kanban-specific keyboard guidance, so the
  keyboard contract below follows from the WCAG and APG quotes. No code is copied from any surveyed system.

## Findings and decision

1. A kanban board shows cards in columns, one column per stage of the process (Wikipedia). Each column is a named
   region; each card is a list item with a group named by the card's text.
2. Moving a card is a button, not a drag. WCAG 2.5.7 requires a single-pointer alternative to any drag; the component
   gives each card one "Move to <column>" button per other column, so a card moves by click or tap with no drag.
3. Each move button is a native button, so Tab, Enter and Space work with no extra code. The APG grid contract (quoted
   above) is not used: a board with per-card buttons is not a grid of cells, and the keyboard model is the native
   button order.
4. After a move the button leaves the DOM with its old column, so focus is returned to the moved card's list item
   (tabIndex -1). Without this, focus would fall to the page body after each move.
5. Moving a card calls onMove with the card and the target column, so the parent can persist the move.

## States

Default draws every column. Empty says "No columns on this board." when there are no columns and "No cards in this
column." for a column that has no cards. Loading is a status region reading "Loading <label>…". Error is an alert region
with the message given. Disabled sets aria-disabled on the region and disables every move button, so the board is still
read but no move is possible. Invalid does not apply: a card's column is not an input value.

## Keyboard and ARIA contract

Each move is a native button: Tab reaches it, Enter and Space activate it. The button's accessible name is "Move to
<column>", the same words as its visible text (WCAG 2.5.3). The card's group is named by the card, so the button is read in
context. Columns are regions named by the column title. Focus is moved to the card after a move (finding 4).

## Responsive behaviour

The root is an inline-size container named "kanban-boards". Below the md breakpoint (640px) the columns stack in one
column; from md they form an auto-fit grid with a minimum column width of 180px. Move buttons are at least 44 by 44 CSS
pixels, the enhanced target size in WCAG 2.5.5, so a touch user can hit each one.

## Dark-theme token mapping

Columns use --ds-surface-muted with a --ds-border edge; cards use --ds-surface with a --ds-border-strong edge; the region
uses --ds-surface and --ds-text. Column and empty text use --ds-text-muted. All of these tokens flip under
[data-theme="dark"]. Contrast per token pair in dark theme is not measured in this record.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): Chrome "✅ 106 - 158: Supported"; Safari
  "✅ 16.0 - 27.1: Supported"; Firefox "✅ 110 - 161: Supported". Below those versions the columns stay stacked in one
  column, so every card and its move buttons remain reachable.
  Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- Cards cannot be reordered within a column; only the column changes.
- The board does not persist moves; the parent receives onMove and must save them.
- The APG keyboard model for a multi-column board is not implemented beyond native button order; no arrow-key navigation
  between columns exists.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
