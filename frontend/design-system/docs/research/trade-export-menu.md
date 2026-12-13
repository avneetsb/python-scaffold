# Research: trade export menu (CSV of all or shown trades; download link; menu button keyboard contract)

Bead: scaffold-rx1.5.4.6 (catalog component Trade export menu). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text (whitespace normalized).
Export-domain quotes are carried from docs/research/finance/fin-tradebook.md.

## Sources and quotes

- W3C APG, Menu Button pattern (https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/): "opens the menu and places focus on the
  first menu item".
- W3C APG, Menu Button pattern: "Space : Opens the menu and places focus on the first menu item."
- Atlassian, dropdown menu usage (https://atlassian.design/components/dropdown-menu/usage): "A dropdown menu displays a list of
  actions or options to a user." and "The menu has a focus lock which traps the focus within the menu."
- Carbon Design System, data table usage (https://carbondesignsystem.com/components/data-table/usage/): "The table toolbar is
  reserved for global table actions such as table settings, complex filters, exporting, or editing table data."
- Primer, action menu (https://primer.style/product/components/action-menu/): "If true, focus will not be returned to the
  anchor or returnFocusRef when the menu closes."
- MDN, a element download attribute (https://developer.mozilla.org/en-US/docs/Web/API/HTMLAnchorElement/download): "It reflects
  the download attribute of the <a> element."
- IETF RFC 4180 (https://datatracker.ietf.org/doc/html/rfc4180): "Fields containing line breaks (CRLF), double quotes, and commas
  should be enclosed in double-quotes."
- Carried from fin-tradebook.md, Journalit (learned, not used): export as CSV when the platform gives a choice (paraphrase) and "Keep
  original columns".

## Systems surveyed (learned, not used)

- Atlassian (dropdown menu): the menu lists actions, with a focus lock inside it while open (quoted above).
- Primer (action menu): focus return on close is a documented choice; this preset returns focus to the trigger on every close.
- Carbon: exporting belongs in the table toolbar, not in the rows (quoted above).
- Journalit (carried): CSV by default, original column names kept.

## Findings and decision

1. The export is a menu button, so the choice of scope (all or shown) is one menu, not two buttons. Two items: "All trades (5)
   as CSV" and "Shown trades (5) as CSV", each with its count.
2. CSV by default with the original column names (Trade ID, Symbol, Side, Date, Quantity, Price, Fee, P&L, Tags), so the file
   can be pasted back into the import (round-trip tested in finance/tradebook).
3. Money is exact decimal text in the currency (price 12.34, fee 1.00, P&L -120.50); an open trade has an empty P&L cell.
   Fields with a comma, a double quote or a line break are quoted (RFC 4180).
4. The download is a data URL on a link named "Download trades.csv", so it needs no server. The link is built from the
   current trades, so a change in the trades changes the download.
5. The status line says how many trades were prepared ("Prepared 2 trades for export as CSV."), and says so when a scope has
   none ("No shown trades to export.").
6. Keyboard: the trigger opens the menu on Enter, Space or ArrowDown; the first item takes focus; ArrowDown, ArrowUp, Home and
   End move between items; Escape closes the menu and returns focus to the trigger.

## States

Default offers both scopes of five sample trades. No trades disables the trigger and says "No trades to export." Shown trades
empty says "No shown trades to export." and offers no link.

## Keyboard and ARIA

The trigger is a button with aria-haspopup menu and aria-expanded. The menu is a list with role menu, named by the label, and
each item is a menuitem inside a role none list item. Focus is moved by the WAI-ARIA menu button key contract. The status
region announces the result.

## Responsive behavior

The root is an inline-size container named "trade-export-menu". Below 640 px the menu is as wide as the trigger's container.
From 640 px the menu is max-content, at least 16 rem wide.

## Dark-theme token mapping

The trigger and the download link use --ds-color-brand-600 with --ds-color-neutral-0 text. The menu uses --ds-surface-muted and
--ds-border-strong; items use --ds-text. Light and dark stories cover both themes.

## Browser notes

- Data URLs in links with the download attribute work in Chrome, Safari and Firefox. Very large exports may be slow to open as a
  data URL; the export is for the tradebook sizes the blotter shows.
- The download attribute is honored by the supported engines (quoted above from MDN).
- Chrome, Safari and Firefox were not run in a browser in this session.

## Gaps (named, not closed)

- CSV formula injection is not neutralized: a cell beginning with = is written as it is. This is a named risk, shared with the
  import preset.
- The export holds one file format (CSV). Other formats and column choice are not offered.
- Focus returns to the trigger on every close (APG), which differs from the Primer option that can skip it; the choice is stated.
- The data URL is not revoked because none is created with createObjectURL; a large export keeps its text in the link.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
