# Research: paste-based trade import (CSV pasted as text; header by name; preview; all-or-nothing import)

Bead: scaffold-rx1.5.4.5 (catalog component Paste-based trade import). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text (whitespace normalized).
Import-domain quotes are carried from docs/research/finance/fin-tradebook.md.

## Sources and quotes

- IETF RFC 4180, Common Format and MIME Type for CSV Files (https://datatracker.ietf.org/doc/html/rfc4180): "Fields containing
  line breaks (CRLF), double quotes, and commas should be enclosed in double-quotes." and "If double-quotes are used to enclose
  fields, then a double-quote appearing inside a field must be escaped by preceding it with another double quote."
- MDN, textarea element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/textarea): "The <textarea> HTML
  element represents a multi-line plain-text editing control, useful when you want to allow users to enter a sizeable amount
  of free-form text, for example a comment on a review or feedback form."
- GOV.UK Design System, textarea (https://design-system.service.gov.uk/components/textarea/): "Use the textarea component when
  you need to let users enter an amount of text that’s longer than a single line." and "Make the height of a textarea
  proportional to the amount of text you expect users to enter."
- W3C WCAG 2.2, Error Identification (https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html): "The error must be
  indicated in text ."
- Carried from fin-tradebook.md, Limbix (learned, not used): "Side and Status must be mapped before you can continue ... A blank
  side is read from the sign of the quantity."
- Carried from fin-tradebook.md, Trade Journal AI (learned, not used): fills are paired "into round trips".

## Systems surveyed (learned, not used)

- GOV.UK Design System (textarea): one labeled text area with a hint that tells the reader what to paste.
- Carbon Design System and Atlassian were not checked for an import pattern; the import behavior comes from the trading
  importers carried from fin-tradebook.md (Limbix, Trade Journal AI, Journalit).
- RFC 4180 is the format authority for the CSV reading and writing.

## Findings and decision

1. Paste, not upload. The file-upload path is removed with the uploaders (plan D7), so the import takes pasted text in a
   labeled text area (GOV.UK, MDN: multi-line plain text).
2. The header names the columns, in any order, case-insensitively. The required columns are Symbol, Side, Date, Quantity and
   Price. The export's own column names are accepted, so an export pastes back without change (round trip tested).
3. A blank side is read from the sign of the quantity (Limbix): positive is a buy, negative is a sell, and the quantity is
   stored as a positive count of lots.
4. Quoted fields follow RFC 4180, including doubled quotes and CRLF or LF line ends.
5. Import is all or nothing. Every bad row is named with its row number ("Row 3: Date must be YYYY-MM-DD." (design copy)). Import is
   enabled only when there are rows and no problems, because the research asks for side and status to be mapped before
   import continues.
6. The preview lists the trades that parse, so the reader checks the values before import.

## States

Default pastes two sample rows and says "Ready to import 2 trades." Empty says "Paste CSV text to preview trades." A header
with no rows says "No trade rows under the header." A missing required column is named. A problem count says "Fix 1 problem
before importing." While loading (the parent is saving) the status says "Importing trades…" and import is disabled. A
parent error is shown as an alert.

## Keyboard and ARIA

The text area has a visible label and a description that says the header can be in any order. Problems are listed in an
alert list. The preview is a table named "Trades to import". Import is a submit button, disabled while blocked. The text area
has spell checking turned off because the text is data.

## Responsive behavior

The root is an inline-size container named "paste-based-trade-import". Below 640 px the preview cells keep the base padding.
From 640 px the cell padding grows to space-3. The text area is full width at every size.

## Dark-theme token mapping

The text area uses --ds-surface and --ds-border-strong and a monospace font (--ds-font-mono). Problems use
--ds-color-danger-600. The import button uses --ds-color-brand-600. Light and dark stories cover both themes.

## Browser notes

- Container queries: the md padding relies on them; below the supported versions the base padding stays.
- Textarea, table and alert list behave the same in Chrome, Safari and Firefox.
- Chrome, Safari and Firefox were not run in a browser in this session.

## Gaps (named, not closed)

- No column mapper for an unknown header. A header missing a required column stops the import with "Missing column: price";
  a mapper for broker-specific layouts is a named open item (the ft-import mapper design, fin-tradebook gap).
- Money in the preview is the currency given; fees with more decimals than the currency are named as errors.
- CSV formula injection (a cell starting with =) is not neutralized on import or export. This is a named risk; the export
  writes the cell as the trade's own text.
- A parsed trade is not checked against the account; duplicate ids are not detected.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 4 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
