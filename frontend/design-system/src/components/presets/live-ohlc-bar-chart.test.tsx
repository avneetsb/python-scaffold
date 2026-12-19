import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LiveOHLCBarChart } from "./live-ohlc-bar-chart";

// Research live-ohlc-bar-chart.md: each bar is one OHLC glyph, rejected bars are counted, the region is named, and the
// description carries the exact net move and extremes. Fixture: three USD bars, one rising, one falling, one rising.

const bars = [
  { label: "09:30", open: 10000, high: 10100, low: 9950, close: 10050, volume: 500 },
  { label: "09:31", open: 10050, high: 10120, low: 10000, close: 10010, volume: 300 },
  { label: "09:32", open: 10010, high: 10080, low: 9990, close: 10070, volume: 400 },
];

describe("LiveOHLCBarChart (research live-ohlc-bar-chart.md)", () => {
  it("names its region and describes the exact net move and extremes", () => {
    render(<LiveOHLCBarChart bars={bars} />);
    expect(screen.getByRole("region", { name: "Live OHLC bar chart" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Live OHLC bar chart of 3 bars (0 rejected): net move 0.70 from first open to last close; highest high 101.20 at 09:31; lowest low 99.50 at 09:30.",
    );
  });

  it("draws one bar glyph per valid bar, with the direction in words on each", () => {
    const { container } = render(<LiveOHLCBarChart bars={bars} />);
    expect(container.querySelectorAll("rect")).toHaveLength(0);
    expect(container.querySelectorAll("[data-bar-index]")).toHaveLength(3);
    expect(container.querySelectorAll('[data-direction="down"]')).toHaveLength(1);
    expect(container.querySelector('[data-bar-index="1"] title')?.textContent).toBe(
      "09:31, down: open 100.50, high 101.20, low 100.00, close 100.10",
    );
  });

  it("counts rejected bars and leaves them out of the drawing", () => {
    const bad = { label: "09:33", open: 10070, high: 10000, low: 9990, close: 10020, volume: 10 };
    const { container } = render(<LiveOHLCBarChart bars={[...bars, bad]} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain("(1 rejected)");
    expect(container.querySelectorAll("[data-bar-index]")).toHaveLength(3);
  });

  it("alerts when every bar was rejected, and states the empty state with no bars", () => {
    const bad = { label: "09:33", open: 10070, high: 10000, low: 9990, close: 10020, volume: 10 };
    const { rerender } = render(<LiveOHLCBarChart bars={[bad]} />);
    expect(screen.getByRole("alert").textContent).toBe(
      "All 1 bars were rejected: prices and volume must be whole numbers, high must be at least open and close, and low at most open and close.",
    );
    rerender(<LiveOHLCBarChart />);
    expect(screen.getByText("No data to chart.")).toBeTruthy();
  });

  it("announces loading and errors, and emits its md container rule", () => {
    const { container, rerender } = render(<LiveOHLCBarChart bars={bars} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading live ohlc bar chart…");
    rerender(<LiveOHLCBarChart bars={bars} error="Feed unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Feed unavailable");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container live-ohlc-bar-chart (min-width: 640px)",
    );
  });

  it("sets an inline-size container named after the component", () => {
    const { container } = render(<LiveOHLCBarChart bars={bars} />);
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("live-ohlc-bar-chart");
  });
});
