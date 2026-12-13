/**
 * Tradebook model for the tradebook presets (research docs/research/finance/fin-tradebook.md). Pure TypeScript,
 * no React.
 *
 * A trade is one executed row of the tradebook. Amounts are integer minor units (decision D8), so fees, prices and
 * P&L are exact. Filters, bulk tags, CSV import (RFC 4180 records, paste-based) and CSV export are pure functions, so
 * the presets and their tests share one definition of each.
 */

import { fromDecimalString, money, toDecimalString } from "./money";

export type TradeSide = "buy" | "sell";

export interface Trade {
  readonly id: string;
  readonly symbol: string;
  readonly side: TradeSide;
  /** Calendar date, YYYY-MM-DD. */
  readonly date: string;
  /** Whole lots, above zero. */
  readonly qty: bigint;
  readonly priceMinor: bigint;
  readonly feeMinor: bigint;
  /** Realized P&L in minor units; null while the trade is open. */
  readonly pnlMinor: bigint | null;
  /** Normalized tags (lowercase, one space between words), unique, in the order they were added. */
  readonly tags: readonly string[];
}

/** Sample trades in USD for catalog stories and default states. Amounts are minor units (cents). */
export const SAMPLE_TRADES: readonly Trade[] = [
  {
    id: "T-1001",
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
    id: "T-1002",
    symbol: "BETA",
    side: "buy",
    date: "2026-12-03",
    qty: 50n,
    priceMinor: 4000n,
    feeMinor: 50n,
    pnlMinor: -12050n,
    tags: ["news"],
  },
  {
    id: "T-1003",
    symbol: "GAMMA",
    side: "sell",
    date: "2026-12-04",
    qty: 200n,
    priceMinor: 810n,
    feeMinor: 125n,
    pnlMinor: null,
    tags: [],
  },
  {
    id: "T-1004",
    symbol: "ACME",
    side: "buy",
    date: "2026-12-05",
    qty: 100n,
    priceMinor: 1210n,
    feeMinor: 100n,
    pnlMinor: 0n,
    tags: ["breakout", "flat"],
  },
  {
    id: "T-1005",
    symbol: "BETA",
    side: "sell",
    date: "2026-12-06",
    qty: 50n,
    priceMinor: 4100n,
    feeMinor: 50n,
    pnlMinor: 5000n,
    tags: ["breakout"],
  },
];

/** Normalize a tag for storage and matching: trimmed, lowercase, single spaces. Null when nothing is left. */
export function normalizeTag(text: string): string | null {
  const tag = text.trim().toLowerCase().replace(/\s+/g, " ");
  return tag === "" ? null : tag;
}

export interface TradeFilter {
  /** Case-insensitive part of the symbol. Empty matches every symbol. */
  readonly symbol: string;
  readonly side: TradeSide | "any";
  /** "won" is P&L above zero, "lost" is P&L below zero, "open" has no P&L yet. */
  readonly outcome: "any" | "won" | "lost" | "open";
  /** Exact tag, normalized. Empty matches every trade. */
  readonly tag: string;
}

export const NO_TRADE_FILTER: TradeFilter = { symbol: "", side: "any", outcome: "any", tag: "" };

function matchesOutcome(trade: Trade, outcome: TradeFilter["outcome"]): boolean {
  if (outcome === "any") return true;
  if (outcome === "open") return trade.pnlMinor === null;
  if (trade.pnlMinor === null) return false;
  return outcome === "won" ? trade.pnlMinor > 0n : trade.pnlMinor < 0n;
}

/** Trades that satisfy every active facet of the filter, in their original order. Pure. */
export function filterTrades(trades: readonly Trade[], filter: TradeFilter): Trade[] {
  const symbol = filter.symbol.trim().toUpperCase();
  const tag = normalizeTag(filter.tag);
  return trades.filter(
    (t) =>
      (symbol === "" || t.symbol.toUpperCase().includes(symbol)) &&
      (filter.side === "any" || t.side === filter.side) &&
      matchesOutcome(t, filter.outcome) &&
      (tag === null || t.tags.includes(tag)),
  );
}

/** Distinct tags across the trades, sorted. Pure. */
export function distinctTags(trades: readonly Trade[]): string[] {
  return [...new Set(trades.flatMap((t) => t.tags))].sort();
}

export type BulkTagAction = "add" | "remove";

export interface BulkTagResult {
  readonly trades: Trade[];
  /** Number of selected trades whose tags changed. */
  readonly changed: number;
}

/**
 * Add or remove one tag on every selected trade. A trade already holding the tag (on add) or not holding it (on
 * remove) is left as it is and not counted. The tag is normalized first; an empty tag throws. Pure.
 */
export function applyBulkTags(
  trades: readonly Trade[],
  selectedIds: ReadonlySet<string>,
  tagText: string,
  action: BulkTagAction,
): BulkTagResult {
  const tag = normalizeTag(tagText);
  if (tag === null) throw new Error("Tag must not be empty");
  let changed = 0;
  const next = trades.map((t) => {
    if (!selectedIds.has(t.id)) return t;
    const has = t.tags.includes(tag);
    if (action === "add" && !has) {
      changed += 1;
      return { ...t, tags: [...t.tags, tag] };
    }
    if (action === "remove" && has) {
      changed += 1;
      return { ...t, tags: t.tags.filter((x) => x !== tag) };
    }
    return t;
  });
  return { trades: next, changed };
}

/** Column names for CSV export and import. Import accepts these names in any order, case-insensitively. */
export const TRADE_CSV_COLUMNS = [
  "Trade ID",
  "Symbol",
  "Side",
  "Date",
  "Quantity",
  "Price",
  "Fee",
  "P&L",
  "Tags",
] as const;

/** One CSV field, quoted when it holds a comma, a double quote or a line break (RFC 4180). */
function csvField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/**
 * Trades as RFC 4180 CSV with a header row. Records end in CRLF. Prices, fees and P&L are exact decimal strings in
 * `currency`; an open trade has an empty P&L cell; tags are separated by "; ". Pure.
 */
export function toTradeCsv(trades: readonly Trade[], currency: string): string {
  const lines = [TRADE_CSV_COLUMNS.map(csvField).join(",")];
  for (const t of trades) {
    const cells = [
      t.id,
      t.symbol,
      t.side,
      t.date,
      t.qty.toString(),
      toDecimalString(money(t.priceMinor, currency)),
      toDecimalString(money(t.feeMinor, currency)),
      t.pnlMinor === null ? "" : toDecimalString(money(t.pnlMinor, currency)),
      t.tags.join("; "),
    ];
    lines.push(cells.map(csvField).join(","));
  }
  return lines.map((line) => `${line}\r\n`).join("");
}

/**
 * Split CSV text into records of fields. Handles quoted fields with doubled quotes, and CRLF or LF line ends. A final
 * line break does not add an empty record. Pure.
 */
export function parseCsvRecords(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  let i = 0;
  while (i < text.length) {
    const ch = text[i] ?? "";
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 2;
        continue;
      }
      if (ch === '"') quoted = false;
      else field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === ",") {
      record.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      record.push(field);
      records.push(record);
      record = [];
      field = "";
    } else field += ch;
    i += 1;
  }
  if (field !== "" || record.length > 0) {
    record.push(field);
    records.push(record);
  }
  return records;
}

export interface TradeImportResult {
  /** Rows that parsed cleanly. Import is allowed only when `errors` is empty. */
  readonly trades: Trade[];
  /** One message per problem, each naming the row (the header is row 1). */
  readonly errors: string[];
}

const REQUIRED_COLUMNS = ["symbol", "side", "date", "quantity", "price"] as const;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parse pasted CSV into trades. The header names the columns (case-insensitive, any order). Required: Symbol, Side,
 * Date, Quantity, Price. Blank Side is read from the sign of Quantity (positive buys, negative sells). Quantity is
 * stored as a positive count of lots. Fee and P&L are optional decimals; a blank P&L means open. Blank Trade ID is
 * replaced by "row N". Pure.
 */
export function parseTradeCsv(text: string, currency: string): TradeImportResult {
  const records = parseCsvRecords(text).filter((r) => !(r.length === 1 && r[0]?.trim() === ""));
  const header = (records[0] ?? []).map((h) => h.trim().toLowerCase());
  const errors: string[] = [];
  for (const column of REQUIRED_COLUMNS) {
    if (!header.includes(column)) errors.push(`Missing column: ${column}`);
  }
  if (errors.length > 0) return { trades: [], errors };

  const col = (name: string) => header.indexOf(name);
  const trades: Trade[] = [];
  records.slice(1).forEach((record, index) => {
    const row = index + 2;
    const cell = (name: string) => (record[col(name)] ?? "").trim();
    const before = errors.length;
    const symbol = cell("symbol");
    if (symbol === "") errors.push(`Row ${row}: Symbol is blank.`);

    const quantityText = cell("quantity");
    let qty = 0n;
    if (!/^-?\d+$/.test(quantityText))
      errors.push(`Row ${row}: Quantity must be a whole number of lots.`);
    else {
      qty = BigInt(quantityText);
      if (qty === 0n) errors.push(`Row ${row}: Quantity must not be zero.`);
    }

    const sideText = cell("side").toLowerCase();
    let side: TradeSide | null = null;
    if (sideText === "buy" || sideText === "sell") side = sideText;
    else if (sideText === "") side = qty < 0n ? "sell" : "buy";
    else errors.push(`Row ${row}: Side must be buy or sell.`);

    const date = cell("date");
    if (!DATE_PATTERN.test(date)) errors.push(`Row ${row}: Date must be YYYY-MM-DD.`);

    let priceMinor: bigint | null = null;
    try {
      priceMinor = fromDecimalString(cell("price"), currency).minor;
      if (priceMinor <= 0n) errors.push(`Row ${row}: Price must be above zero.`);
    } catch {
      errors.push(`Row ${row}: Price must be a decimal amount in ${currency}.`);
    }

    let feeMinor = 0n;
    if (cell("fee") !== "") {
      try {
        feeMinor = fromDecimalString(cell("fee"), currency).minor;
        if (feeMinor < 0n) errors.push(`Row ${row}: Fee must not be negative.`);
      } catch {
        errors.push(`Row ${row}: Fee must be a decimal amount in ${currency}.`);
      }
    }

    let pnlMinor: bigint | null = null;
    if (cell("p&l") !== "") {
      try {
        pnlMinor = fromDecimalString(cell("p&l"), currency).minor;
      } catch {
        errors.push(`Row ${row}: P&L must be a decimal amount in ${currency}.`);
      }
    }

    const tags = [
      ...new Set(
        cell("tags")
          .split(";")
          .map(normalizeTag)
          .filter((t): t is string => t !== null),
      ),
    ];
    const id = cell("trade id") === "" ? `row ${row}` : cell("trade id");

    if (errors.length === before && side !== null && priceMinor !== null) {
      trades.push({
        id,
        symbol,
        side,
        date,
        qty: qty < 0n ? -qty : qty,
        priceMinor,
        feeMinor,
        pnlMinor,
        tags,
      });
    }
  });
  return { trades, errors };
}
