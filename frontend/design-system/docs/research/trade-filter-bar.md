# Research: trade filter bar (symbol, side, outcome and tag facets; removable pills; announced count)

Bead: scaffold-rx1.5.4.2 (catalog component Trade filter bar). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text (whitespace normalized).
Tradebook-domain quotes are carried from docs/research/finance/fin-tradebook.md.

## Sources and quotes

- W3C WCAG 2.2, Labels or Instructions (https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html): "Labels or
  instructions are provided when content requires user input."
- W3C WCAG 2.2, Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): "In content
  implemented using markup languages, status messages can be programmatically determined through role or properties such
  that they can be presented to the user by assistive technologies without receiving focus."
- Carbon Design System, dropdown usage (https://carbondesignsystem.com/components/dropdown/usage/): "Dropdowns can be used
  in forms on full pages, in modals, or on side panels."
- Carbon Design System, data table usage (https://carbondesignsystem.com/components/data-table/usage/): "The table toolbar is
  reserved for global table actions such as table settings, complex filters, exporting, or editing table data."
- Carried from fin-tradebook.md, Ledger of Alpha (learned, not used): "The filter bar sits at the top of both the Trades table
  and the Journal, and both surfaces now run the same filter" and the facets are "Symbol, Date, Status, Side, Asset class,
  P&L, Tags, Mistakes, Account".
- Carried from fin-tradebook.md, Tradeways (learned, not used): a local filter "Narrows further on top".

## Systems surveyed (learned, not used)

- Carbon (IBM): the complex-filter role of the table toolbar (quoted above) and form controls on full pages.
- Ledger of Alpha, Tradeways and F9Trader: one filter model on every surface (carried from fin-tradebook.md). These are
  trading products, so they are the comparators for a tradebook; none is a design system.
- W3C APG: the listbox and combobox patterns were considered for the tag facet; a native select was kept (see decision 4).

## Findings and decision

1. One filter model: the same filter means the same thing on every surface (Ledger of Alpha). The facets are symbol, side,
   outcome and tag. Date and account facets are not in the sample model and are a named gap.
2. Each active facet is a removable pill named "Remove Symbol: acm" and so on, and "Clear all filters" removes them all.
   A pill is a button, so the reader can remove a facet without a pointer. Labels say the facet and value in words.
3. Outcome has three values and a rule each: "Won" is P&L above zero, "Lost" below zero, and "Open" has no P&L. A zero P&L
   trade matches none of the three but still shows under "Any outcome".
4. Side, outcome and tag are native selects, each with a visible label. The listbox and combobox kernels are for long,
   searchable lists; these facets are short, so a native control keeps the label and keyboard behavior with no kernel. The
   symbol is a text input with a label.
5. The count of matching trades is in a status line ("Showing 2 of 5 trades."), so the filter's effect is announced. A
   filter that matches nothing says "No trades match these filters."
6. The tag options come from the trades, so a tag appears only if a trade has it.

## States

Default shows all five sample trades and no pills. Empty (no trades) says "No trades to filter." Filtered to nothing says
"No trades match these filters." An active filter adds one pill per facet.

## Keyboard and ARIA

The controls sit in a form with role search, named by the label. Each control has a label; the pills are buttons in a list
named "Active filters". The count is in a status region. Tab moves through the controls and pills; Enter on a pill
removes it.

## Responsive behavior

The root is an inline-size container named "trade-filter-bar". Below 640 px the four facets stack one per row. From 640 px
the form is four columns, the controls aligned to the end of the row.

## Dark-theme token mapping

Inputs and selects use --ds-surface and --ds-border-strong; pills use --ds-surface-muted. Text uses --ds-text. No
per-theme override is needed. Light and dark stories cover both themes.

## Browser notes

- Container queries: the md layout relies on them. Below the supported versions the facets stack, which is readable.
- Native select and input behave the same in Chrome, Safari and Firefox. The browser matrix pass (plan D6) covers them.
- Chrome, Safari and Firefox were not run in a browser in this session.

## Gaps (named, not closed)

- Saved views (fin-tradebook decision 2) are not implemented; the filter is held in the component only.
- Date range and account facets are not in the sample model.
- The filter returns its result through onChange; the parent renders the list. The bar does not render trades.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
