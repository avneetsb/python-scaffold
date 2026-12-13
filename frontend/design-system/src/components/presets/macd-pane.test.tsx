import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MACDPane } from "./macd-pane";

// Research macd-pane.md: MACD is the 12-day EMA minus the 26-day EMA, the signal is a 9-day EMA of it, and the
// histogram is the difference. Fixture: 40 bars at one close, so every EMA equals the close and the MACD, signal and
// histogram are exactly zero from the index where each first exists (MACD at 25, signal at 33).

function flat(n: number) {
  return Array.from({ length: n }, (_, i) => ({
    label: `b${i}`,
    open: 10000,
    high: 10000,
    low: 10000,
    close: 10000,
    volume: 1,
  }));
}

describe("MACDPane (research macd-pane.md)", () => {
  it("describes the latest MACD, signal and histogram in currency, exactly zero on a flat series", () => {
    render(<MACDPane bars={flat(40)} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "MACD(12, 26, 9) of 40 bars (0 rejected): latest MACD 0.00, signal 0.00, histogram 0.00, MACD level with the signal line.",
    );
  });

  it("states how many bars the signal needs when there are too few", () => {
    const { container } = render(<MACDPane bars={flat(20)} />);
    expect(container.textContent).toContain("MACD(12, 26, 9) needs 34 valid bars.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("draws the MACD line and the signal line, and a histogram column only where the signal exists", () => {
    const { container } = render(<MACDPane bars={flat(40)} />);
    expect(container.querySelectorAll("path")).toHaveLength(2);
    // The signal starts at index 33, so indices 33 to 39 have a histogram value: 7 columns.
    expect(container.querySelectorAll("[data-bar-index]")).toHaveLength(7);
  });

  it("names its region and emits its md container rule", () => {
    const { container } = render(<MACDPane bars={flat(40)} />);
    expect(screen.getByRole("region", { name: "MACD pane" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container macd-pane (min-width: 640px)",
    );
  });
});
