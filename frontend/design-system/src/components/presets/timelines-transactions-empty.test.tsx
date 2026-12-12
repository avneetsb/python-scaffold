import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { orderTimeline, Timelines } from "./timelines";
import { runningBalance, TransactionFeeds } from "./transaction-feeds";

/** State matrix: an empty timeline or period says so; a populated one shows every entry. */
describe("timeline and transaction empty states", () => {
  it("orders dated events oldest first and places undated ones last", () => {
    const ordered = orderTimeline([
      { date: "bad", text: "undated" },
      { date: "2026-02-01", text: "later" },
      { date: "2026-01-01", text: "earlier" },
    ]);
    expect(ordered.map((e) => e.text)).toEqual(["earlier", "later", "undated"]);
  });

  it("says so when a timeline has no events", () => {
    render(<Timelines events={[]} label="History" />);
    expect(screen.getByText("No events recorded.")).toBeTruthy();
  });

  it("carries the balance forward through each transaction", () => {
    expect(
      runningBalance(100, [
        { id: "a", amountCents: -30 },
        { id: "b", amountCents: 50 },
      ]),
    ).toEqual([
      { id: "a", balance: 70 },
      { id: "b", balance: 120 },
    ]);
  });

  it("says so when a period has no transactions", () => {
    render(<TransactionFeeds transactions={[]} />);
    expect(screen.getByText("No transactions in this period.")).toBeTruthy();
  });
});
