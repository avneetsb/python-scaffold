# Research: trading journal UX (entry, review, checklist, emotion and setup tags)

Bead: scaffold-rx1.1.23 (rs-fin-journal). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three
queries), within the K3 budget of 8.

## Sources and quotes

Entry form and setup tags (this pass; learned, not used):

- TakeJournal, https://takejournal.com/docs/trades/journal/: a trade has one "Strategy", "the one setup the trade was
  entered with", and a new name offers "+ New strategy" with its checklist, and an "Undo" message after the change.
- SetupBook guide, https://setupbook.io/guide: "Only General has required fields. Cancel, Check rules and Save sit at
  the foot of every tab, and a tab shows a count when it holds entries and a red dot when something in it needs fixing."
- Trading Metrics, https://www.tradingmetrics.com/en/app-docs/trade-journal/add-new-trade: the entry records portfolio,
  broker, pair and side, and the plan, to "filter performance by portfolio, broker, asset, direction, plan, and
  emotional state".

Review and checklist (this pass; learned, not used):

- One Trade Journal, https://onetradejournal.com/learn/trading-journal-format: a daily note with "Trades taken", "Plan
  followed" (for example "1 of 2"), and "Net P&L".
- Pomegra daily review,
  https://pomegra.io/learn/library/track-e-trading-risk/active-trading/chapter-09-trading-journal/journal-review-routine-daily:
  a checklist of "(1) thesis accuracy, (2) entry quality, (3) emotional discipline, (4) exit discipline, (5) outcome
  category", and "Identify the single largest mistake from today".
- Session Clips, https://sessionclips.com/guide/trade-journaling-best-practices/: capture "1. Pre-trade chart (the
  reason) 2. Entry moment (the trigger) 3. Exit moment (the outcome + management)".

Emotion and state tags (this pass; learned, not used):

- TradeReveal, https://www.tradereveal.com/blog/track-emotions-in-trading-journal: "Grade the state, do not journal the
  story", because "you cannot filter prose".
- Reflectrade, https://reflectrade.com/blog/trading-psychology-journal-track-discipline-emotion-behavior: "attach one
  emotion tag and one behavior tag to each trade. A compact set keeps logging fast and your reviews comparable."
- JournalX, https://journalx.app/blogs/trading-journal-emotion-tracking-mood-log: "Log three things at entry: a state
  tag, an intensity from 1 to 5, and one line on the trigger."

## Findings and decision

1. Entry (journal-entry bead): only the trade's core fields are required (SetupBook). Other sections are tabs that show
   an entry count and an error dot (SetupBook). Destructive changes offer Undo (TakeJournal).
2. Setup (journal-setup bead): one setup per trade, chosen from a list. A new name creates a setup and its checklist in
   one step, and the checklist is shown on the trade (TakeJournal).
3. Emotion (journal-emotion bead): a fixed set of state tags, an intensity from 1 to 5, and a one-line trigger at entry.
   A second short tag at exit (JournalX, Reflectrade). Free text is kept as a note, never as the only record
   (TradeReveal).
4. Review (journal-review bead): a daily review of about fifteen minutes with the plan-followed count, the five-item
   checklist, and the single largest mistake with one rule change (One Trade Journal, Pomegra). Capture is pre-trade
   reason, entry trigger, and exit outcome (Session Clips).
5. Filtering (journal-filter bead): trades can be filtered by setup, plan, and emotional state, so tags are what make
   the review usable (Trading Metrics).

## Comparable systems surveyed (learned, not used)

- TakeJournal, SetupBook, Trading Metrics (entry); One Trade Journal, Pomegra, Session Clips (review); TradeReveal,
  Reflectrade, JournalX (emotion). These are trading-journal products and guides. None is a design system; the deviation
  is stated here.

## Gaps (named, not closed)

- No source here measures the usability of these forms; the field set is a proposal from these guides.
- The emotion tag list is a starting set from the guides, not validated for any user group.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
