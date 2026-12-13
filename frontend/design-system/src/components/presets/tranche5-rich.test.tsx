import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HeroBanners } from "./hero-banners";
import { RichTooltips } from "./rich-tooltips";
import { ShimmerPlaceholders, shimmerBlocks } from "./shimmer-placeholders";
import { quoteChange } from "../../finance/quote";
import { StockQuoteBanners } from "./stock-quote-banners";

describe("RichTooltips", () => {
  it("opens with its title and body and closes on Escape", () => {
    render(<RichTooltips title="Retention" body="Kept for 90 days." />);
    fireEvent.focus(screen.getByText("About retention"));
    expect(screen.getByRole("tooltip").textContent).toContain("Kept for 90 days.");
    fireEvent.keyDown(screen.getByText("About retention"), { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("HeroBanners", () => {
  it("reports when the main action is chosen", () => {
    const onAction = vi.fn();
    render(<HeroBanners onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Get started" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe("shimmerBlocks", () => {
  it("bounds the block count to 1 to 8", () => {
    expect(shimmerBlocks(0)).toBe(1);
    expect(shimmerBlocks(20)).toBe(8);
    expect(shimmerBlocks(2.5)).toBe(3);
  });
});

describe("ShimmerPlaceholders", () => {
  it("renders the bounded number of blocks and announces busy", () => {
    const { container } = render(<ShimmerPlaceholders blocks={4} />);
    expect(container.querySelectorAll(".ds-skeleton")).toHaveLength(4);
    expect(screen.getByRole("status").getAttribute("aria-busy")).toBe("true");
  });
});

describe("quoteChange", () => {
  it("computes the signed change and percentage exactly", () => {
    expect(quoteChange(102, 100)).toEqual({ change: 2, percent: 2, sign: "+" });
    expect(quoteChange(90, 100)).toEqual({ change: -10, percent: -10, sign: "-" });
  });

  it("reports no change when there is no previous close", () => {
    expect(quoteChange(50, 0)).toEqual({ change: 0, percent: 0, sign: "" });
  });
});

describe("StockQuoteBanners", () => {
  it("shows the computed change and direction", () => {
    const { container } = render(<StockQuoteBanners symbol="XYZ" price={90} previousClose={100} />);
    expect(container.querySelector("[data-direction]")?.getAttribute("data-direction")).toBe(
      "down",
    );
    expect(screen.getByRole("status").textContent).toContain("10");
  });
});
