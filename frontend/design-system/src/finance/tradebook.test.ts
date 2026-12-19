import { describe, expect, it } from "vitest";
import {
  NO_TRADE_FILTER,
  SAMPLE_TRADES,
  applyBulkTags,
  distinctTags,
  filterTrades,
  normalizeTag,
  parseCsvRecords,
  parseTradeCsv,
  toTradeCsv,
  type Trade,
} from "./tradebook";

// Tradebook model (research fin-tradebook.md). Every expected value is a literal, computed by hand from the sample
// rows in SAMPLE_TRADES (USD minor units, two decimals).

const ids = (trades: readonly Trade[]) => trades.map((t) => t.id);

describe("normalizeTag", () => {
  it("trims, lowercases and collapses spaces; blank is null", () => {
    expect(normalizeTag("  Gap   Fill ")).toBe("gap fill");
    expect(normalizeTag("   ")).toBeNull();
  });
});

describe("filterTrades (one facet at a time, then combined)", () => {
  it("matches the symbol case-insensitively as a part", () => {
    expect(ids(filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, symbol: "acm" }))).toEqual([
      "T-1001",
      "T-1004",
    ]);
  });

  it("filters by side", () => {
    expect(ids(filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, side: "sell" }))).toEqual([
      "T-1003",
      "T-1005",
    ]);
  });

  it("won is P&L above zero, lost is below zero, open has no P&L", () => {
    expect(ids(filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, outcome: "won" }))).toEqual([
      "T-1001",
      "T-1005",
    ]);
    expect(ids(filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, outcome: "lost" }))).toEqual([
      "T-1002",
    ]);
    expect(ids(filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, outcome: "open" }))).toEqual([
      "T-1003",
    ]);
  });

  it("a zero P&L trade is neither won nor lost", () => {
    const flat = filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, outcome: "won" });
    expect(flat.some((t) => t.id === "T-1004")).toBe(false);
    expect(
      filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, outcome: "lost" }).some(
        (t) => t.id === "T-1004",
      ),
    ).toBe(false);
  });

  it("matches an exact normalized tag", () => {
    expect(ids(filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, tag: " Breakout " }))).toEqual([
      "T-1001",
      "T-1004",
      "T-1005",
    ]);
  });

  it("combines facets: BETA and lost leaves only T-1002", () => {
    expect(
      ids(filterTrades(SAMPLE_TRADES, { ...NO_TRADE_FILTER, symbol: "beta", outcome: "lost" })),
    ).toEqual(["T-1002"]);
  });

  it("the empty filter keeps every trade", () => {
    expect(filterTrades(SAMPLE_TRADES, NO_TRADE_FILTER)).toHaveLength(5);
  });
});

describe("distinctTags", () => {
  it("lists each tag once, sorted", () => {
    expect(distinctTags(SAMPLE_TRADES)).toEqual(["breakout", "flat", "news"]);
  });
});

describe("applyBulkTags (selected trades only, exact changed count)", () => {
  it("adds a normalized tag to the selected trades and counts them", () => {
    const result = applyBulkTags(SAMPLE_TRADES, new Set(["T-1001", "T-1002"]), " Gap ", "add");
    expect(result.changed).toBe(2);
    expect(result.trades.find((t) => t.id === "T-1001")?.tags).toEqual(["breakout", "gap"]);
    expect(result.trades.find((t) => t.id === "T-1002")?.tags).toEqual(["news", "gap"]);
    expect(result.trades.find((t) => t.id === "T-1003")?.tags).toEqual([]);
  });

  it("adding a tag a trade already holds changes nothing", () => {
    const once = applyBulkTags(SAMPLE_TRADES, new Set(["T-1001"]), "breakout", "add");
    expect(once.changed).toBe(0);
    expect(once.trades).toEqual(SAMPLE_TRADES);
  });

  it("removes a tag only where it is held", () => {
    const result = applyBulkTags(
      SAMPLE_TRADES,
      new Set(["T-1001", "T-1004"]),
      "breakout",
      "remove",
    );
    expect(result.changed).toBe(2);
    expect(result.trades.find((t) => t.id === "T-1001")?.tags).toEqual([]);
    expect(result.trades.find((t) => t.id === "T-1004")?.tags).toEqual(["flat"]);
    expect(result.trades.find((t) => t.id === "T-1005")?.tags).toEqual(["breakout"]);
  });

  it("rejects an empty tag", () => {
    expect(() => applyBulkTags(SAMPLE_TRADES, new Set(["T-1001"]), "   ", "add")).toThrow(
      "Tag must not be empty",
    );
  });
});

describe("toTradeCsv (exact output, RFC 4180, CRLF records)", () => {
  it("writes the header and exact decimal cells for the first and third sample rows", () => {
    const csv = toTradeCsv([SAMPLE_TRADES[0] as Trade, SAMPLE_TRADES[2] as Trade], "USD");
    expect(csv).toBe(
      [
        "Trade ID,Symbol,Side,Date,Quantity,Price,Fee,P&L,Tags",
        "T-1001,ACME,buy,2026-12-01,100,12.34,1.00,45.00,breakout",
        "T-1003,GAMMA,sell,2026-12-04,200,8.10,1.25,,",
        "",
      ].join("\r\n"),
    );
  });

  it("quotes a field with a comma and keeps a negative P&L exact", () => {
    const trade: Trade = {
      ...(SAMPLE_TRADES[1] as Trade),
      symbol: "A,B",
      pnlMinor: -12050n,
      tags: ["x", "y"],
    };
    expect(toTradeCsv([trade], "USD").split("\r\n")[1]).toBe(
      'T-1002,"A,B",buy,2026-12-03,50,40.00,0.50,-120.50,x; y',
    );
  });

  it("uses the currency exponent: JPY has no decimal places", () => {
    const trade: Trade = { ...(SAMPLE_TRADES[0] as Trade), priceMinor: 1234n, feeMinor: 0n };
    expect(toTradeCsv([trade], "JPY").split("\r\n")[1]).toBe(
      "T-1001,ACME,buy,2026-12-01,100,1234,0,4500,breakout",
    );
  });
});

describe("parseCsvRecords", () => {
  it("handles quoted commas, doubled quotes and CRLF or LF ends", () => {
    expect(parseCsvRecords('a,"b,c","d""e"\r\nx,,y\n')).toEqual([
      ["a", "b,c", 'd"e'],
      ["x", "", "y"],
    ]);
  });

  it("returns no records for empty text", () => {
    expect(parseCsvRecords("")).toEqual([]);
  });
});

describe("parseTradeCsv (header by name, blank side from sign, all-or-nothing errors)", () => {
  it("reads a header in any order, a blank side from the sign, and optional P&L as open", () => {
    const text = [
      "price,quantity,symbol,date,side,P&L,Fee,Tags,Trade ID",
      "12.34,100,ACME,2026-12-01,buy,45.00,1.00,Breakout,T-9",
      "8.10,-200,GAMMA,2026-12-04,,,1.25,,",
    ].join("\n");
    expect(parseTradeCsv(text, "USD")).toEqual({
      trades: [
        {
          id: "T-9",
          symbol: "ACME",
          side: "buy",
          date: "2026-12-01",
          qty: 100n,
          priceMinor: 1234n,
          feeMinor: 100n,
          pnlMinor: 4500n,
          tags: ["breakout"],
        },
        {
          id: "row 3",
          symbol: "GAMMA",
          side: "sell",
          date: "2026-12-04",
          qty: 200n,
          priceMinor: 810n,
          feeMinor: 125n,
          pnlMinor: null,
          tags: [],
        },
      ],
      errors: [],
    });
  });

  it("names every bad row and keeps the rows that parsed", () => {
    const text = [
      "Symbol,Side,Date,Quantity,Price",
      "ACME,buy,2026-12-01,0,12.34",
      ",buy,2026-12-01,100,12.34",
      "BETA,hold,2026-12-01,100,40.00",
      "GAMMA,sell,01/12/2026,100,8.10",
      "DELTA,buy,2026-12-01,100,12.345",
      "EPSILON,sell,2026-12-02,10,5.00",
    ].join("\n");
    const result = parseTradeCsv(text, "USD");
    expect(result.errors).toEqual([
      "Row 2: Quantity must not be zero.",
      "Row 3: Symbol is blank.",
      "Row 4: Side must be buy or sell.",
      "Row 5: Date must be YYYY-MM-DD.",
      "Row 6: Price must be a decimal amount in USD.",
    ]);
    expect(result.trades.map((t) => t.symbol)).toEqual(["EPSILON"]);
  });

  it("reports a missing required column and reads no rows", () => {
    expect(parseTradeCsv("Symbol,Side,Date,Quantity\nACME,buy,2026-12-01,100", "USD")).toEqual({
      trades: [],
      errors: ["Missing column: price"],
    });
  });

  it("round-trips the export format back to the same trades", () => {
    const parsed = parseTradeCsv(toTradeCsv(SAMPLE_TRADES, "USD"), "USD");
    expect(parsed.errors).toEqual([]);
    expect(parsed.trades).toEqual(SAMPLE_TRADES);
  });
});
