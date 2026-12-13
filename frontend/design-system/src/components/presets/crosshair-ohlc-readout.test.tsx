import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { changeText, CrosshairOHLCReadout } from "./crosshair-ohlc-readout";

// Research crosshair-ohlc-readout.md: the readout is a keyboard slider over the bars; the value text names the bar and
// gives exact figures; change is exact in minor units and in basis points of the previous close.
// Fixture: three USD bars with closes 100.50, 100.10, 100.70 (minor units 10050, 10010, 10070).

const bars = [
  { label: "09:30", open: 10000, high: 10100, low: 9950, close: 10050, volume: 500 },
  { label: "09:31", open: 10050, high: 10120, low: 10000, close: 10010, volume: 300 },
  { label: "09:32", open: 10010, high: 10080, low: 9990, close: 10070, volume: 400 },
];

describe("changeText (exact change)", () => {
  it("is signed, with the change in currency and in percent of the previous close", () => {
    // 10070 - 10010 = 60 minor units; 60 / 10010 is 59.94 bps, which rounds half away from zero to 60 bps, i.e. 0.6%.
    expect(changeText(bars[2]!, bars[1], "USD")).toBe("+0.60 (+0.6%)");
    expect(changeText(bars[1]!, bars[0], "USD")).toBe("-0.40 (-0.4%)");
  });

  it("is n/a for the first bar", () => {
    expect(changeText(bars[0]!, undefined, "USD")).toBe("n/a");
  });
});

describe("CrosshairOHLCReadout (research crosshair-ohlc-readout.md)", () => {
  it("starts on the last bar and names it with its exact figures as the slider value text", () => {
    render(<CrosshairOHLCReadout bars={bars} />);
    const slider = screen.getByRole("slider");
    expect(slider.getAttribute("aria-valuenow")).toBe("2");
    expect(slider.getAttribute("aria-valuemax")).toBe("2");
    expect(slider.getAttribute("aria-valuetext")).toBe(
      "09:32: open 100.10, high 100.80, low 99.90, close 100.70, change +0.60 (+0.6%), volume 400",
    );
  });

  it("moves with the arrow keys, Home and End, and clamps at the ends", () => {
    const onIndexChange = vi.fn();
    render(<CrosshairOHLCReadout bars={bars} defaultIndex={1} onIndexChange={onIndexChange} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider.getAttribute("aria-valuenow")).toBe("2");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider.getAttribute("aria-valuenow")).toBe("2");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider.getAttribute("aria-valuenow")).toBe("2");
  });

  it("shows the first bar's change as n/a", () => {
    render(<CrosshairOHLCReadout bars={bars} defaultIndex={0} />);
    expect(screen.getByText("n/a")).toBeTruthy();
    expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toContain(
      "change n/a, volume 500",
    );
  });

  it("states that no bar is under the crosshair when there are none", () => {
    render(<CrosshairOHLCReadout />);
    expect(screen.getByText("No bar under the crosshair.")).toBeTruthy();
    expect(screen.queryByRole("slider")).toBeNull();
  });

  it("sets a 44 pixel minimum target and an inline-size container named after the component", () => {
    const { container } = render(<CrosshairOHLCReadout bars={bars} />);
    expect(container.querySelector("style")?.textContent).toContain("min-height: 44px");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container crosshair-ohlc-readout (min-width: 640px)",
    );
    const root = container.querySelector("[data-crosshair-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("crosshair-ohlc-readout");
  });
});
