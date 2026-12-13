import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IndicatorOverlays } from "./indicator-overlays";

// Research indicator-overlays.md: overlays are drawn on the candles; each line has its own dash pattern; the description
// gives the latest value of each overlay in currency to the minor unit. Fixture: three USD bars with closes 10050,
// 10010, 10070 and volumes 500, 300, 400. With periods of 2, the latest values are worked out by hand:
// SMA(2) = (10010 + 10070) / 2 = 10040; EMA(2) = (2 * 10070 + 10030) / 3 = 10056.67, rounded to 10057;
// Bollinger(2, 2) middle 10040 with sd 30 gives upper 10100 and lower 9980; VWAP = 36145000 / 3600 = 10040.28.

const bars = [
  { label: "09:30", open: 10000, high: 10100, low: 9950, close: 10050, volume: 500 },
  { label: "09:31", open: 10050, high: 10120, low: 10000, close: 10010, volume: 300 },
  { label: "09:32", open: 10010, high: 10080, low: 9990, close: 10070, volume: 400 },
];

describe("IndicatorOverlays (exact latest values)", () => {
  it("describes the latest SMA, EMA, Bollinger bands and VWAP to the minor unit", () => {
    render(<IndicatorOverlays bars={bars} smaPeriod={2} emaPeriod={2} bollingerPeriod={2} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Indicator overlays on 3 bars (0 rejected): SMA(2) 100.40; EMA(2) 100.57; Bollinger(2, 2) upper 101.00, middle 100.40, lower 99.80; VWAP 100.40.",
    );
  });

  it("says an overlay is not yet available when the bars do not fill its window", () => {
    render(<IndicatorOverlays bars={bars} overlays={["sma"]} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Indicator overlays on 3 bars (0 rejected): SMA(20) not yet available.",
    );
  });

  it("draws one path per line: SMA, EMA, three Bollinger lines and VWAP", () => {
    const { container } = render(
      <IndicatorOverlays bars={bars} smaPeriod={2} emaPeriod={2} bollingerPeriod={2} />,
    );
    expect(container.querySelectorAll("path")).toHaveLength(6);
  });

  it("draws the overlays selected, with a dash pattern for each line", () => {
    const { container } = render(
      <IndicatorOverlays bars={bars} overlays={["ema"]} emaPeriod={2} />,
    );
    expect(container.querySelectorAll("path")).toHaveLength(1);
    expect(container.querySelector("path")?.getAttribute("style")).toContain(
      "stroke-dasharray: 6 3",
    );
  });

  it("names its region and states the empty state with no bars", () => {
    const { container } = render(<IndicatorOverlays />);
    expect(
      screen.getByRole("region", { name: "Indicator overlays (SMA, EMA, Bollinger, VWAP)" }),
    ).toBeTruthy();
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("sets an inline-size container named after the component", () => {
    const { container } = render(<IndicatorOverlays bars={bars} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container indicator-overlays (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerName).toBe("indicator-overlays");
  });
});
