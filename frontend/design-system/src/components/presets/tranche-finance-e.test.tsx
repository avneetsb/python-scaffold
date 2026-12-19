import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AuditTrailLogs, auditFor } from "./audit-trail-logs";
import { FinancialTickers } from "./financial-tickers";
import { IncomeStatementTrees, netIncome } from "./income-statement-trees";
import { ReconciliationSplitViews, reconCounts } from "./reconciliation-split-views";

describe("auditFor", () => {
  it("filters to one actor, newest first, and keeps all when no actor is given", () => {
    const events = [
      { at: 1, actor: "ada", action: "a" },
      { at: 3, actor: "grace", action: "b" },
      { at: 2, actor: "ada", action: "c" },
    ];
    expect(auditFor(events, "ADA").map((e) => e.action)).toEqual(["c", "a"]);
    expect(auditFor(events, "").map((e) => e.at)).toEqual([3, 2, 1]);
  });
});

describe("AuditTrailLogs", () => {
  it("shows only the filtered actor's events", () => {
    render(<AuditTrailLogs actor="ada" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByText(/grace/)).toBeNull();
  });
});

describe("netIncome and IncomeStatementTrees", () => {
  it("computes net income as revenue minus expenses", () => {
    const revenue = { name: "R", amountCents: 90000 };
    const expenses = {
      name: "E",
      children: [
        { name: "Rent", amountCents: 30000 },
        { name: "Staff", amountCents: 25000 },
      ],
    };
    expect(netIncome(revenue, expenses)).toBe(35000);
  });

  it("states the computed net income", () => {
    render(<IncomeStatementTrees />);
    expect(screen.getByText("Net income 35000")).toBeInTheDocument();
  });
});

describe("FinancialTickers", () => {
  it("shows each quote's direction from its change", () => {
    const { container } = render(<FinancialTickers />);
    const dirs = Array.from(container.querySelectorAll("[data-direction]")).map((el) =>
      el.getAttribute("data-direction"),
    );
    expect(dirs).toEqual(["up", "down"]);
  });
});

describe("reconCounts and ReconciliationSplitViews", () => {
  it("counts matched and unmatched rows and keeps both lists", () => {
    expect(
      reconCounts([
        { id: "a", matched: true },
        { id: "b", matched: false },
        { id: "c", matched: true },
      ]),
    ).toEqual({ matched: 2, unmatched: 1 });
    render(<ReconciliationSplitViews />);
    expect(screen.getByText("1 unmatched")).toBeInTheDocument();
    expect(screen.getByText("2 matched")).toBeInTheDocument();
  });
});
