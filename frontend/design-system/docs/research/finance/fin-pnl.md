# Research: FIFO vs average-cost P&L; metrics definitions (expectancy, profit factor, Sharpe, Sortino, max drawdown, MAE/MFE)

Bead: scaffold-rx1.1 (rs-fin-pnl). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Cost basis and lots (IRS and UBS, this pass):

- IRS stocks FAQ,
  https://www.irs.gov/faqs/capital-gains-losses-and-sale-of-home/stocks-options-splits-traders/stocks-options-splits-traders-1:
  "The basis of stocks or bonds you own generally is the purchase price plus the costs of purchase, such as commissions
  and recording or transfer fees." and "When selling securities, you should be able to identify the specific shares you
  are selling."
- UBS cost basis reporting, https://onlineservices.ubs.com/staticfiles/pws/adobe/Cost_basis_Dec_2011.pdf: "tax lots
  represent those account positions with a unique purchase date and cost basis" and a lot relief method "establishes an
  ordering mechanism for removing shares from an account when sold."

Risk-adjusted metrics (Investopedia and Princeton, this pass):

- Sharpe ratio, https://www.investopedia.com/terms/s/sharperatio.asp: "Excess returns are those above an industry
  benchmark or the risk-free rate of return."
- Sharpe and Sortino, https://faq.library.princeton.edu/econ/faq/11377: "Sharpe ratio = (Return of portfolio-Risk Free
  rate)/ Standard deviation of portfolio's excess return" and "Sortino Ratio is a variant of the Sharpe Ratio where the
  standard deviation of the portfolio's excess return is replaced with the standard deviation of the downside."
- Sortino versus Sharpe,
  https://www.investopedia.com/ask/answers/010815/what-difference-between-sharpe-ratio-and-sortino-ratio.asp: "The
  Sortino ratio is a variation of the Sharpe ratio that only factors in downside risk."

Excursions (trade analysis sources, this pass):

- MAE and MFE, https://iamforextrader.com/en/guides/mae-mfe/: "MAE measures the largest observed move against a position
  from its entry; MFE measures the largest observed move in its favor. Both use only the interval while the position is
  open." and "MAE and MFE are nonnegative magnitudes; the final gross movement keeps its sign."
- MAE and MFE glossary, https://foliograph.ch/en/glossary/mae-mfe: "For a long position the MAE is the distance from the
  entry price to the lowest price during the trade, the MFE the distance to the highest price. For a short position it
  works the other way round."

## Findings and decision

1. Lots are the unit of P&L. Each purchase creates a tax lot with its own date and cost basis (UBS). Basis is the price
   plus costs of purchase (IRS). Costs are part of the lot, not a separate line.
2. Lot relief is a selectable method. FIFO is the default; average cost and specific identification are options (UBS lot
   relief; IRS specific identification). The method is stored with the account, and it changes only prospectively.
3. Realized P&L comes from closed lots under the selected method. Unrealized P&L marks open lots to the current price.
   Both are integer minor units (fin-numerics).
4. Sharpe and Sortino take an explicit risk-free rate and the stated standard deviation (Princeton). Sortino uses only
   downside deviation (Investopedia). The metric definitions are fixed in f-metrics with a test per formula.
5. MAE and MFE are nonnegative magnitudes measured only while the position is open (iamforextrader), computed from the
   long or short direction rule (Foliograph). The final gross move keeps its sign and is reported separately.
6. Expectancy, profit factor and max drawdown are not sourced in this record beyond the standard definitions; they are
   specified in f-metrics with exact-output fixtures, and the source gap is stated below.

## Comparable systems surveyed (learned, not used)

- Investopedia (Sharpe and Sortino reference), Princeton library (formula statement), and Foliograph and iamforextrader
  (MAE and MFE glossary and guide). These are finance references and journal tools, not design systems.
- The DoD asks for three design systems. This record is a metrics reference, so the comparators are finance sources; the
  deviation is stated here.

## Gaps (named, not closed)

- Tax treatment is out of scope; the IRS and UBS sources are cited for lot and basis mechanics only, and they are US
  sources.
- The annualization convention (periods per year) and the sample versus population standard deviation are not settled by
  these sources. f-metrics must state both as parameters with a default and a test.
- Expectancy, profit factor and max drawdown definitions were not retrieved in this bead. They are a gap for f-metrics
  to close with its own source before its tests are written.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
