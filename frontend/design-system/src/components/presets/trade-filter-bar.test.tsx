import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TradeFilterBar } from "./trade-filter-bar";

// TradeFilterBar (research fin-tradebook.md): facets filter the sample trades exactly, each active facet is a removable
// pill, and the count of matching trades is announced.

const status = () => screen.getByRole("status").textContent;

describe("TradeFilterBar facets (exact counts)", () => {
  it("starts with every trade shown and no pills", () => {
    render(<TradeFilterBar />);
    expect(status()).toBe("Showing 5 of 5 trades.");
    expect(screen.queryByRole("list", { name: "Active filters" })).toBeNull();
  });

  it("a symbol part narrows the trades and adds a removable pill", () => {
    const onChange = vi.fn();
    render(<TradeFilterBar onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Symbol"), { target: { value: "acm" } });
    expect(status()).toBe("Showing 2 of 5 trades.");
    expect(onChange.mock.calls[0]?.[1].map((t: { id: string }) => t.id)).toEqual([
      "T-1001",
      "T-1004",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Symbol: acm" }));
    expect(status()).toBe("Showing 5 of 5 trades.");
  });

  it("side and outcome narrow together", () => {
    render(<TradeFilterBar />);
    fireEvent.change(screen.getByLabelText("Side"), { target: { value: "sell" } });
    expect(status()).toBe("Showing 2 of 5 trades.");
    fireEvent.change(screen.getByLabelText("Outcome"), { target: { value: "lost" } });
    expect(status()).toBe("No trades match these filters.");
  });

  it("a tag offered from the trades filters on that tag", () => {
    render(<TradeFilterBar />);
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "news" } });
    expect(status()).toBe("Showing 1 of 5 trades.");
    expect(screen.getByRole("button", { name: "Remove Tag: news" })).toBeTruthy();
  });

  it("Clear all filters restores every trade", () => {
    render(<TradeFilterBar />);
    fireEvent.change(screen.getByLabelText("Outcome"), { target: { value: "won" } });
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "breakout" } });
    expect(status()).toBe("Showing 2 of 5 trades.");
    fireEvent.click(screen.getByRole("button", { name: "Clear all filters" }));
    expect(status()).toBe("Showing 5 of 5 trades.");
    expect((screen.getByLabelText("Outcome") as HTMLSelectElement).value).toBe("any");
  });
});

describe("TradeFilterBar input dependence and empty state", () => {
  it("says so when there are no trades to filter", () => {
    render(<TradeFilterBar trades={[]} />);
    expect(status()).toBe("No trades to filter.");
  });

  it("names the filter the reader set in words, not as a code", () => {
    render(
      <TradeFilterBar initialFilter={{ symbol: "", side: "buy", outcome: "open", tag: "" }} />,
    );
    expect(screen.getByRole("button", { name: "Remove Side: Buy" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove Outcome: Open" })).toBeTruthy();
    expect(status()).toBe("No trades match these filters.");
  });
});

describe("TradeFilterBar frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<TradeFilterBar />);
    const root = container.querySelector("[data-trade-filter-bar-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("trade-filter-bar");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container trade-filter-bar (min-width: 640px)",
    );
  });
});
