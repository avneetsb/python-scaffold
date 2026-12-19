import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RSIPane, rsiZone } from "./rsi-pane";

// Research rsi-pane.md: RSI is Wilder's, on a fixed 0 to 100 scale with the 30 and 70 levels; the first value needs
// period + 1 bars. Fixture closes 10050, 10010, 10070 with period 2: change -40 then +60, so average gain 30 and
// average loss 20 at index 2, RS 1.5, RSI 100 - 100 / 2.5 = 60.00.

function bar(label: string, close: number) {
  return { label, open: close, high: close, low: close, close, volume: 1 };
}

describe("rsiZone", () => {
  it("reads the value in words at the Wilder levels", () => {
    expect(rsiZone(70)).toBe("overbought (70 and above)");
    expect(rsiZone(30)).toBe("oversold (30 and below)");
    expect(rsiZone(50)).toBe("neutral (between 30 and 70)");
  });
});

describe("RSIPane (research rsi-pane.md)", () => {
  it("describes the latest RSI to two places with its zone", () => {
    render(
      <RSIPane period={2} bars={[bar("09:30", 10050), bar("09:31", 10010), bar("09:32", 10070)]} />,
    );
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "RSI(2) of 3 bars (0 rejected): latest 60.00 at 09:32, neutral (between 30 and 70).",
    );
  });

  it("reads a run of rises as overbought at 100", () => {
    render(<RSIPane period={2} bars={[bar("a", 100), bar("b", 101), bar("c", 102)]} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "RSI(2) of 3 bars (0 rejected): latest 100.00 at c, overbought (70 and above).",
    );
  });

  it("states how many bars the period needs when there are too few", () => {
    const { container } = render(<RSIPane bars={[bar("a", 1), bar("b", 2)]} />);
    expect(container.textContent).toContain("RSI(14) needs 15 valid bars.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("names its region and emits its md container rule", () => {
    const { container } = render(
      <RSIPane period={2} bars={[bar("a", 1), bar("b", 2), bar("c", 3)]} />,
    );
    expect(screen.getByRole("region", { name: "RSI pane" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container rsi-pane (min-width: 640px)",
    );
  });
});
