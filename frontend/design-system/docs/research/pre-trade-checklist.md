# Research: pre-trade checklist (checks before an order, with the order's risk against the account limit)

Bead: scaffold-rx1.5.1.4 (catalog component Pre-trade checklist). The journal quotes are carried from
docs/research/finance/fin-journal.md (bead scaffold-rx1.1.23). The stop-order quote and the checkbox quotes were fetched
with curl for this record and checked verbatim against the extracted text.

## Sources and quotes

Pre-trade capture and setup checklists (carried from fin-journal.md; learned, not used):

- Session Clips, https://sessionclips.com/guide/trade-journaling-best-practices/: capture "1. Pre-trade chart (the
  reason) 2. Entry moment (the trigger) 3. Exit moment (the outcome + management)".
- TakeJournal, https://takejournal.com/docs/trades/journal/: a new setup name creates a setup and its checklist, and the
  checklist is shown on the trade.

Stop orders (fetched for this record):

- Wikipedia, Stop-loss order (https://en.wikipedia.org/wiki/Stop-loss_order): "A stop order or stop-loss order is an order
  to buy or sell a stock once the price of the stock reaches a specified price, known as the stop price."

Checkboxes (fetched for this record):

- GOV.UK Design System, checkboxes (https://design-system.service.gov.uk/components/checkboxes/): "If needed, add a hint
  explaining this, for example, ‘Select all that apply’."
- W3C ARIA APG, Checkbox (Mixed-State) example (https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/): "When the checkbox has
  focus, pressing the Space key changes the state of the checkbox."
- PatternFly checkbox, https://www.patternfly.org/components/forms/checkbox/design-guidelines/, as quoted in
  checkboxes.md: use checkboxes for "5 or fewer options".

Design systems surveyed (learned, not used):

- GOV.UK Design System (link above).
- PatternFly (link above).

The journal products above are trading-journal apps and guides, not design systems; the deviation is stated here, as in
fin-journal.md. No code is copied from any surveyed system.

## Findings and decision

1. The checks are a short list the trader ticks before the order (Session Clips: capture the reason before the trade). The
   default list has four items, inside PatternFly's five-option limit for checkboxes.
2. The order's risk is the quantity times the distance from entry to stop, in minor units (`riskCheck`). The stop is a
   price at which the order is triggered (Wikipedia), so its distance from entry is the loss per unit. The distance is an
   absolute value, so a stop on either side is measured the same way.
3. The limit is the account times a rate in basis points (`multiplyBps`), rounded half away from zero. The default is 100
   bps (1%). A risk equal to the limit fits; a risk above it does not.
4. The verdict is one line, in this order: no checks set; risk over the limit; checks left (singular and plural); ready
   (`checklistVerdict`). The risk line states the amount over the limit in currency.
5. A verdict of "Ready to place the order." requires every check ticked and the risk within the limit. The risk check is
   not a checkbox, so the reader cannot tick past it.

## States

Default shows the four checks, a risk of $50.00 against a $100.00 limit, and the verdict "Not ready: 4 checks left."
Over-limit shows the amount over the limit in the risk line. Empty (no checks) says so and gives the verdict "Not ready: no
checks are set." Loading is a status region; error is an alert region. Disabled disables every check and sets
aria-disabled on the region.

## Keyboard and ARIA

Tab moves through the checks; Space toggles the focused check (APG). The checks are native inputs in label elements, so
the label row is clickable (Nova Scotia). The fieldset has the legend "Before you enter". The verdict is a status region,
so it is announced when it changes without moving focus. The risk line is text, not a control.

## Responsive behaviour

The root is an inline-size container named "pre-trade-checklist". From md (640px) the checks are in two columns; below md
they are one column. Each check row has a 44px minimum height at every size, meeting the enhanced target size (WCAG 2.2,
as quoted in audit-trail-logs.md).

## Dark-theme token mapping

The fieldset frame uses --ds-border and the text uses --ds-text. The over-limit risk line uses --ds-color-danger-600, and
the normal line uses the inherited --ds-text. All flip under [data-theme="dark"]; the danger hue stays constant
(COLOR_GUIDELINES). Light and dark stories are provided.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries), as recorded in audit-trail-logs.md. Below
  the supported versions the checks stack in one column, which is still usable.
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- No source here sets the 1% default. The limit is a parameter of the module; the default is a design choice and needs the
  owner's risk policy before it is presented as a rule.
- The stop's side (long or short) is not checked; a stop on the wrong side is measured as a distance, not rejected.
- The checks are a fixed list passed as props; the card does not store a checklist per strategy (TakeJournal's setup
  checklist is not built).
- Position sizing beyond one fixed-risk rule (volatility sizing, portfolio exposure) is out of scope.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
