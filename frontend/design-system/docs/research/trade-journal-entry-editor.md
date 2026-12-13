# Research: trade journal entry editor (core fields, setup, emotion tag, intensity and trigger at entry)

Bead: scaffold-rx1.5.1.1 (catalog component Trade journal entry editor). The journal-domain quotes are carried from
docs/research/finance/fin-journal.md (bead scaffold-rx1.1.23, retrieved with web_search in that session). The form and
browser quotes are checked verbatim against text in this record's sources, as named below.

## Sources and quotes

Journal domain (carried from fin-journal.md; learned, not used):

- SetupBook guide, https://setupbook.io/guide: "Only General has required fields. Cancel, Check rules and Save sit at
  the foot of every tab, and a tab shows a count when it holds entries and a red dot when something in it needs fixing."
- TakeJournal, https://takejournal.com/docs/trades/journal/: a trade carries "the one setup the trade was entered with".
- JournalX, https://journalx.app/blogs/trading-journal-emotion-tracking-mood-log: "Log three things at entry: a state
  tag, an intensity from 1 to 5, and one line on the trigger."
- Reflectrade, https://reflectrade.com/blog/trading-psychology-journal-track-discipline-emotion-behavior: "attach one
  emotion tag and one behavior tag to each trade. A compact set keeps logging fast and your reviews comparable."

Form controls (learned, not used):

- W3C WCAG 2.2, Labels or Instructions (https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), as
  quoted in audit-trail-logs.md: "Labels or instructions are provided when content requires user input."
- GOV.UK Design System, checkboxes (https://design-system.service.gov.uk/components/checkboxes/), fetched for this
  record: "If needed, add a hint explaining this, for example, ‘Select all that apply’." The hint is the pattern for the
  description line under the quantity field.

Design systems surveyed (learned, not used; the form patterns come from their checkbox and label guidance):

- GOV.UK Design System (link above).
- USWDS checkbox (https://designsystem.digital.gov/components/checkbox/), as quoted in checkboxes.md: "They're always
  followed by a label or instructions that clearly indicate what checking the box represents."
  the whole area clickable (both label and radio button)".

The journal products above are trading-journal apps and guides, not design systems; the deviation is stated here, as in
fin-journal.md. No code is copied from any surveyed system.

## Findings and decision

1. Required fields are the trade's core: symbol, quantity and entry price (SetupBook). Setup, emotion tag, intensity and
   trigger are optional at entry.
2. Emotion is a fixed set of six state tags (`emotionTags`) with "No tag" as the default; intensity is a 1 to 5 select;
   the trigger is one text line (JournalX, Reflectrade).
3. Validation is pure (`validateTradeDraft`). Quantity must be a whole number of lots (`isValidQuantity`). The price is an
   exact decimal (`fromDecimalString`), above zero, and on the tick grid (`roundToTick`). No floating point touches an
   amount (decision D8).
4. The notional value (quantity times price) is computed in bigint minor units and shown through Intl once the draft is
   valid. While a required field is invalid the line says so instead of showing a guess.
5. Errors appear after Save, through FormField: the message is in an alert region, linked by `aria-describedby`, and the
   control gets `aria-invalid`. Success is a status region. Save does nothing when a field fails.
6. One form, not tabs with counts and error dots (SetupBook). A single form fits the core-field set. Reason: the tab
   layout needs a tab kernel that is not yet built; this is a named gap.

## States

Default shows a sample draft. Empty (`emptyTradeDraft`) shows blank core fields and a Buy side. Invalid appears after a
failed Save with the messages named above. Loading is a status region; error is an alert region. Disabled disables every
field and the Save button, and sets aria-disabled on the region.

## Keyboard and ARIA

The component uses native controls only: Tab and Shift+Tab move between fields, the native select keys choose a side,
tag or intensity, and Enter in a text field submits the form (native behavior). The region is named by the label; each
field is labelled by its FormField. No APG composite widget is used, so no arrow-key contract applies.

## Responsive behaviour

The root is an inline-size container named "trade-journal-entry-editor". From the md breakpoint (640px) the fields sit
in two columns; the button, notional line and status span both. Below md the form is one column. Inputs, selects and
the button have a 44px minimum height at every size, meeting the enhanced target size (WCAG 2.2, as quoted in
audit-trail-logs.md).

## Dark-theme token mapping

Fields use --ds-surface for the background, --ds-border-strong for the border and --ds-text for the text. The Save button
uses --ds-color-brand-600 with --ds-color-neutral-0 text, and errors use --ds-color-danger-600. The surface flips under
[data-theme="dark"]; brand and danger hues stay constant (COLOR_GUIDELINES). Light and dark stories are provided.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries), as recorded in audit-trail-logs.md: "Size
  queries in Container Queries provide a way to query the size of a container, and conditionally apply CSS to the
  content of that container." Below the supported versions the form stacks in one column, which is still usable.
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- No source here measures the usability of this form; the field set is a proposal from the guides above.
- The emotion tag list is a starting set from the guides, not validated for any user group.
- Undo for destructive changes (TakeJournal) and the tabbed layout with counts (SetupBook) are not built.
- Lot size and tick size are passed as numbers; the form does not load an instrument catalogue or a trading calendar.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
