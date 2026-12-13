# Research: trading ledger (double entry, cash and position ledgers, reconciliation, corporate actions)

Bead: scaffold-rx1.1 (rs-fin-ledger). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Double entry and separate ledgers (this pass; learned, not used):

- Twisp position accounting, https://www.twisp.com/docs/guides/position-accounting.md: a buy is modelled as "debit the
  customer's cash account for the purchase amount and credit the customer's securities account for the purchased
  security."
- Fintech Engineering Handbook, https://handbook.fintechengineer.io/chapters/money/investment-operations.html: "Cash and
  securities are different asset types with different settlement cycles, different reconciliation artifacts, and
  different regulatory treatment. Model them as separate ledgers, not as different rows in the same table." and the cash
  account tracks "settled cash, unsettled cash (from pending trades or deposits), and any sweep balances".
- ZagTrader, https://www.zagtrader.com/platform/finance-accounting: "Buying power falls the moment an order is placed.
  Only settled cash can be withdrawn." and "Bank statements, custodian holdings and custodian cash are matched daily.
  Unmatched items become a worklist."

Reconciliation (this pass; learned, not used):

- Swoopr cash reconciliation,
  https://www.getswoopr.com/trading-technology/oms-ems-reconciliation/cash-and-buying-power-reconciliation/: "Unlike
  position reconciliation (where the OMS and broker should agree exactly, modulo timing), cash balances legitimately
  differ because the two systems apply transactions on different schedules: commissions are often credited by the broker
  on settlement date and accrued by the OMS on trade date".
- Devancore, https://devancore.com/glossary/cash-reconciliation-software/: the first match is "comparing the firm's
  accounting book of record, trade settlement flows, fee postings, and dividend receipts against the bank or custodian
  statement."

Corporate actions (this pass; learned, not used):

- IRS stocks FAQ,
  https://www.irs.gov/faqs/capital-gains-losses-and-sale-of-home/stocks-options-splits-traders/stocks-options-splits-traders:
  "If you own stock that has split and now own additional shares, you must adjust your basis per share or per the lots
  of the stock you own."
- HQ FS, https://hq-fs.com/blog/tracking-stock-etf-portfolio: a reinvested dividend has two events that "both have to be
  recorded": the dividend is income, and the reinvestment creates new lots.
- TheWill, https://thewill.tech/help/assets/portfolio-corporate-actions: corporate actions "can change the number of
  shares you hold, the cost basis of your position, or the overall structure of your investment."

## Findings and decision

1. Separate ledgers (ledger-model bead): cash and positions are separate ledgers, each double entry. A trade posts a
   cash debit or credit and a position change in the same transaction (Twisp, Fintech Handbook). Cash carries settled
   and unsettled balances, and buying power falls at order time, before settlement (ZagTrader, Fintech Handbook).
2. Reconciliation (ledger-reconciliation bead): the internal book is matched to the broker or custodian statement on a
   daily cadence. Positions must match exactly, modulo timing. Cash may differ within a known timing window, such as
   commission accrual on trade date and credit on settlement date (Swoopr). Unmatched items go to a worklist and are not
   silently forced (ZagTrader, Devancore).
3. Corporate actions (ledger-corporate-actions bead): a split changes the lot count and the per-share basis, and the
   total basis stays the same (IRS). A dividend reinvestment posts two entries, an income entry and a new lot entry (HQ
   FS). A corporate action is a ledger event, not an edit to history (TheWill).

## Comparable systems surveyed (learned, not used)

- Twisp, Fintech Engineering Handbook, ZagTrader (ledger models); Swoopr and Devancore (reconciliation); HQ FS and
  TheWill (corporate actions in portfolio trackers). These are brokerage and portfolio-accounting products and
  references, the right comparators for a trading ledger. None is a design system; the deviation is stated here.

## Gaps (named, not closed)

- The settlement cycle length (for example T+1) is not stated by these sources and is not used as a fixed value here.
  The ledger takes the settlement date from the instrument rules, to be sourced in the ledger bead.
- Tax treatment is out of scope; the IRS source is cited for basis mechanics only, and it is a US source.
- The currency exponent table noted in the money decision remains a separate known gap.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
