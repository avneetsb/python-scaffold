import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PreTradeChecklist, checklistVerdict, riskCheck } from "./pre-trade-checklist";
import { money } from "../../finance/money";

// PreTradeChecklist (research pre-trade-checklist.md): the order's risk is exact and must fit the account limit, the
// checks are ticked one by one, and the verdict names what is still missing.

const base = {
  currency: "USD",
  accountMinor: 1000000,
  riskLimitBps: 100,
  quantity: 100,
  entryMinor: 1250,
  stopMinor: 1200,
};

describe("riskCheck (exact fixtures)", () => {
  it("measures 100 shares at a 50-cent stop distance against a 1% limit", () => {
    const r = riskCheck(base);
    expect(r.risk).toEqual(money(5000, "USD"));
    expect(r.limit).toEqual(money(10000, "USD"));
    expect(r.withinLimit).toBe(true);
  });

  it("measures a stop above entry the same way", () => {
    const r = riskCheck({ ...base, entryMinor: 1200, stopMinor: 1250 });
    expect(r.risk).toEqual(money(5000, "USD"));
  });

  it("fails the limit when the size grows past it, and keeps the exact amount", () => {
    const r = riskCheck({ ...base, quantity: 300 });
    expect(r.risk).toEqual(money(15000, "USD"));
    expect(r.withinLimit).toBe(false);
  });

  it("accepts a risk equal to the limit", () => {
    expect(riskCheck({ ...base, quantity: 200 }).withinLimit).toBe(true);
  });
});

describe("checklistVerdict", () => {
  it("names the missing checks, the limit breach, or readiness, in that order", () => {
    expect(checklistVerdict(4, 0, true)).toBe("Not ready: 4 checks left.");
    expect(checklistVerdict(4, 3, true)).toBe("Not ready: 1 check left.");
    expect(checklistVerdict(4, 4, false)).toBe("Not ready: risk is over the limit.");
    expect(checklistVerdict(4, 4, true)).toBe("Ready to place the order.");
    expect(checklistVerdict(0, 0, true)).toBe("Not ready: no checks are set.");
  });
});

describe("PreTradeChecklist input dependence", () => {
  it("shows the risk of the order against the limit in currency and percent", () => {
    render(<PreTradeChecklist />);
    expect(screen.getByText("Risk $50.00 of $100.00 limit (1% of account).")).toBeTruthy();
    expect(screen.getByText("Not ready: 4 checks left.")).toBeTruthy();
  });

  it("names the amount over the limit when the size is too large", () => {
    render(<PreTradeChecklist quantity={300} />);
    expect(
      screen.getByText("Risk $150.00 of $100.00 limit (1% of account). Over the limit by $50.00."),
    ).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Not ready: risk is over the limit.");
  });

  it("is ready only when every check is ticked and the risk fits", () => {
    render(<PreTradeChecklist />);
    const boxes = screen.getAllByRole("checkbox");
    for (const box of boxes) fireEvent.click(box);
    expect(screen.getByRole("status").textContent).toBe("Ready to place the order.");
    fireEvent.click(boxes[0]!);
    expect(screen.getByRole("status").textContent).toBe("Not ready: 1 check left.");
  });

  it("stays not ready when all checks are ticked but the risk is over the limit", () => {
    render(<PreTradeChecklist quantity={300} />);
    for (const box of screen.getAllByRole("checkbox")) fireEvent.click(box);
    expect(screen.getByRole("status").textContent).toBe("Not ready: risk is over the limit.");
  });
});

describe("PreTradeChecklist frame (research pre-trade-checklist.md)", () => {
  it("names its region and groups the checks", () => {
    render(<PreTradeChecklist label="Pre-trade checklist" />);
    expect(screen.getByRole("region", { name: "Pre-trade checklist" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Before you enter" })).toBeTruthy();
    expect(screen.getByLabelText("Setup matches the plan")).toBeTruthy();
  });

  it("says so when no checks are set", () => {
    render(<PreTradeChecklist items={[]} />);
    expect(screen.getByText("No checks are set for this strategy.")).toBeTruthy();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Not ready: no checks are set.");
  });

  it("states the loading and error cases", () => {
    const { rerender } = render(<PreTradeChecklist loading />);
    expect(screen.getByText("Loading checks…")).toBeTruthy();
    rerender(<PreTradeChecklist error="Limits unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Limits unavailable");
  });

  it("disables every check when disabled", () => {
    render(<PreTradeChecklist disabled />);
    for (const box of screen.getAllByRole("checkbox")) {
      expect((box as HTMLInputElement).disabled).toBe(true);
    }
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<PreTradeChecklist />);
    const root = container.querySelector("[data-pre-trade-checklist-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("pre-trade-checklist");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container pre-trade-checklist (min-width: 640px)",
    );
  });
});
