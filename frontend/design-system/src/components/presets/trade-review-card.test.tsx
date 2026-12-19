import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TradeReviewCard, reviewSummary } from "./trade-review-card";

// TradeReviewCard (research trade-review-card.md): the summary is exact over the day's trades, the checklist counts
// what is ticked, and the largest mistake is a labelled field.

/** The value shown beside a summary label, so one figure is not confused with another that has the same text. */
function summaryValue(label: string): string | null {
  return screen.getByText(label).nextElementSibling?.textContent ?? null;
}

const trades = [
  { netPnlMinor: 12500, followedPlan: true },
  { netPnlMinor: -4000, followedPlan: false },
  { netPnlMinor: 3000, followedPlan: true },
];

describe("reviewSummary (exact fixtures)", () => {
  it("counts trades, plan followed, net P&L, expectancy and win rate", () => {
    const s = reviewSummary(trades, "USD");
    expect(s.taken).toBe(3);
    expect(s.followed).toBe(2);
    expect(s.net).toEqual({ minor: 11500n, currency: "USD" });
    // 11500 / 3 = 3833.33, rounded half away from zero to 3833 minor units.
    expect(s.expectancy).toEqual({ minor: 3833n, currency: "USD" });
    // Two of three trades have positive net P&L.
    expect(s.winRate).toBeCloseTo(2 / 3, 12);
  });

  it("has no expectancy or win rate with no trades", () => {
    const s = reviewSummary([], "USD");
    expect(s.taken).toBe(0);
    expect(s.net).toEqual({ minor: 0n, currency: "USD" });
    expect(s.expectancy).toBeNull();
    expect(s.winRate).toBeNull();
  });
});

describe("TradeReviewCard input dependence", () => {
  it("shows the day's summary in currency and percent", () => {
    render(<TradeReviewCard trades={trades} />);
    expect(summaryValue("Plan followed")).toBe("2 of 3");
    expect(summaryValue("Net P&L")).toBe("$115.00");
    expect(summaryValue("Expectancy per trade")).toBe("$38.33");
    expect(summaryValue("Win rate")).toBe("66.67%");
  });

  it("counts the checklist items ticked", () => {
    render(<TradeReviewCard trades={trades} />);
    expect(screen.getByText("Checklist: 0 of 5 done.")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Thesis was accurate"));
    fireEvent.click(screen.getByLabelText("Exit followed the plan"));
    expect(screen.getByText("Checklist: 2 of 5 done.")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Thesis was accurate"));
    expect(screen.getByText("Checklist: 1 of 5 done.")).toBeTruthy();
  });

  it("changes the summary when the trades change", () => {
    const { rerender } = render(<TradeReviewCard trades={trades} />);
    rerender(<TradeReviewCard trades={[{ netPnlMinor: 500, followedPlan: true }]} />);
    expect(summaryValue("Plan followed")).toBe("1 of 1");
    expect(summaryValue("Net P&L")).toBe("$5.00");
    expect(summaryValue("Win rate")).toBe("100%");
  });
});

describe("TradeReviewCard frame (research trade-review-card.md)", () => {
  it("names its region and labels the mistake field", () => {
    render(<TradeReviewCard label="Trade review" />);
    expect(screen.getByRole("region", { name: "Trade review" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Largest mistake today"), {
      target: { value: "Chased the open" },
    });
    expect((screen.getByLabelText("Largest mistake today") as HTMLTextAreaElement).value).toBe(
      "Chased the open",
    );
  });

  it("says so when there are no trades to review", () => {
    render(<TradeReviewCard trades={[]} />);
    expect(screen.getByText("No trades to review today.")).toBeTruthy();
    expect(screen.queryByText("Plan followed")).toBeNull();
    expect(screen.getByText("Checklist: 0 of 5 done.")).toBeTruthy();
  });

  it("states the loading and error cases", () => {
    const { rerender } = render(<TradeReviewCard loading />);
    expect(screen.getByText("Loading trades…")).toBeTruthy();
    rerender(<TradeReviewCard error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
  });

  it("disables the checklist and mistake field when disabled", () => {
    render(<TradeReviewCard disabled />);
    expect((screen.getByLabelText("Thesis was accurate") as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByLabelText("Largest mistake today") as HTMLTextAreaElement).disabled).toBe(
      true,
    );
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<TradeReviewCard />);
    const root = container.querySelector("[data-trade-review-card-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("trade-review-card");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container trade-review-card (min-width: 640px)",
    );
  });
});
