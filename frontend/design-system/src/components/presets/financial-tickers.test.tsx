import { render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

import { FinancialTickers } from "./financial-tickers";

// FinancialTickers (research financial-tickers.md): each direction comes from the price and previous close, and the
// sign is written out, not shown by colour alone.

function directions(ui: ReactElement): (string | null)[] {
  const { container, unmount } = render(ui);
  const out = Array.from(container.querySelectorAll("[data-direction]")).map((el) =>
    el.getAttribute("data-direction"),
  );
  unmount();
  return out;
}

describe("FinancialTickers input dependence", () => {
  it("derives up, down and flat from each price and previous close", () => {
    expect(
      directions(
        <FinancialTickers
          items={[
            { symbol: "A", price: 102, previousClose: 100 },
            { symbol: "B", price: 90, previousClose: 100 },
            { symbol: "C", price: 100, previousClose: 100 },
          ]}
        />,
      ),
    ).toEqual(["up", "down", "flat"]);
  });

  it("changes its output when a quote changes direction", () => {
    const before = directions(
      <FinancialTickers items={[{ symbol: "A", price: 102, previousClose: 100 }]} />,
    );
    const after = directions(
      <FinancialTickers items={[{ symbol: "A", price: 98, previousClose: 100 }]} />,
    );
    expect(before).toEqual(["up"]);
    expect(after).toEqual(["down"]);
  });

  it("writes the price in the currency and the signed percentage in text", () => {
    render(<FinancialTickers items={[{ symbol: "A", price: 102, previousClose: 100 }]} />);
    expect(screen.getByText("$102.00")).toBeTruthy();
    expect(screen.getByText("(+2%)")).toBeTruthy();
  });

  it("says so when a previous close is missing instead of showing a change", () => {
    render(<FinancialTickers items={[{ symbol: "A", price: 5, previousClose: 0 }]} />);
    expect(screen.getByText("(no previous close)")).toBeTruthy();
  });
});

describe("FinancialTickers frame (research financial-tickers.md)", () => {
  it("names its region by the label and exposes each quote as a list item", () => {
    render(<FinancialTickers label="Market ticker" />);
    expect(screen.getByRole("region", { name: "Market ticker" })).toBeTruthy();
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(2);
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<FinancialTickers items={[]} />);
    expect(screen.getByText("No quotes available.")).toBeTruthy();
    rerender(<FinancialTickers loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading quotes…");
    rerender(<FinancialTickers error="Quotes unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Quotes unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<FinancialTickers />);
    const root = container.querySelector("[data-financial-tickers-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("financial-tickers");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container financial-tickers (min-width: 640px)",
    );
  });
});
