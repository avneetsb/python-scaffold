import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PnlHistogram } from "./pnl-histogram";

// Research fin-analytics.md: one bar per bucket of closed-trade P&L, with the count per bucket. Fixture (minor units,
// width 10000): +10000, -5000, +20000, -30000, +12000 fill buckets starting -30000, -20000, -10000, 0, 10000, 20000.

describe("PnlHistogram (research fin-analytics.md)", () => {
  it("names its region and states the bucket count and the fullest bucket", () => {
    render(
      <PnlHistogram netPnlMinor={[10000, -5000, 20000, -30000, 12000]} bucketWidthMinor={10000} />,
    );
    expect(screen.getByRole("region", { name: "P&L histogram" })).toBeTruthy();
    expect(
      screen.getByText("5 closed trades in 6 buckets of $100.00; the fullest bucket holds 2."),
    ).toBeTruthy();
  });

  it("lists every bucket, keeping the empty ones, with its exact bounds and count", () => {
    const { container } = render(
      <PnlHistogram netPnlMinor={[10000, -5000, 20000, -30000, 12000]} bucketWidthMinor={10000} />,
    );
    const rows = Array.from(container.querySelectorAll("tbody tr")).map((r) =>
      Array.from(r.querySelectorAll("th, td")).map((c) => c.textContent),
    );
    expect(rows).toEqual([
      ["-$300.00", "-$200.00", "1"],
      ["-$200.00", "-$100.00", "0"],
      ["-$100.00", "$0.00", "1"],
      ["$0.00", "$100.00", "0"],
      ["$100.00", "$200.00", "2"],
      ["$200.00", "$300.00", "1"],
    ]);
  });

  it("changes its bars when the bucket width changes", () => {
    const { container, rerender } = render(
      <PnlHistogram netPnlMinor={[10000, -5000, 20000, -30000, 12000]} bucketWidthMinor={10000} />,
    );
    const before = container.innerHTML;
    rerender(
      <PnlHistogram netPnlMinor={[10000, -5000, 20000, -30000, 12000]} bucketWidthMinor={50000} />,
    );
    expect(container.innerHTML).not.toBe(before);
    expect(
      screen.getByText("5 closed trades in 2 buckets of $500.00; the fullest bucket holds 3."),
    ).toBeTruthy();
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<PnlHistogram netPnlMinor={[]} />);
    expect(screen.getByText("No closed trades to bin.")).toBeTruthy();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<PnlHistogram loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading P&L histogram…");
    rerender(<PnlHistogram error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<PnlHistogram />);
    const root = container.querySelector("[data-pnl-histogram-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container pnl-histogram (min-width: 640px)",
    );
  });
});
