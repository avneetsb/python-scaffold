import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { describeSpread, signedZ, SpreadChart, spreadStats, spreadZone } from "./spread-chart";

// Research spread-chart.md: the spread is a ratio shown with its mean and standard deviation bands, and the latest
// position is given against the pair's own range. Hand-worked fixture: a = [10, 20, 30], b = [10, 10, 10], so the
// ratios are [1, 2, 3]; mean 2; population variance (1 + 0 + 1) / 3 = 2/3, SD sqrt(2/3) = 0.8165; z of the latest
// (3 - 2) / 0.8165 = 1.2247, which reads +1.22 and lies above +1 SD.

describe("spreadStats (research spread-chart.md)", () => {
  it("gives the mean, population SD and z-score of the ratio", () => {
    const stats = spreadStats([10, 20, 30], [10, 10, 10]);
    expect(stats?.ratios).toEqual([1, 2, 3]);
    expect(stats?.mean).toBe(2);
    expect(stats?.sd).toBeCloseTo(Math.sqrt(2 / 3), 12);
    expect(stats?.latest).toBe(3);
    expect(stats?.z).toBeCloseTo(1 / Math.sqrt(2 / 3), 12);
  });

  it("leaves a bar with a zero denominator out of the statistics", () => {
    const stats = spreadStats([10, 20, 30], [10, 0, 10]);
    expect(stats?.ratios).toEqual([1, null, 3]);
    expect(stats?.mean).toBe(2);
    expect(stats?.sd).toBe(1);
  });

  it("is null with fewer than two valid ratios", () => {
    expect(spreadStats([1], [1])).toBeNull();
    expect(spreadStats([10, 20], [0, 0])).toBeNull();
  });
});

describe("spread text (research spread-chart.md)", () => {
  it("places the latest ratio in words against its own band", () => {
    expect(spreadZone(1.2247)).toBe("above +1 SD");
    expect(spreadZone(-1.5)).toBe("below -1 SD");
    expect(spreadZone(0.4)).toBe("within 1 SD of the mean");
  });

  it("signs the z-score and never shows a minus on zero", () => {
    expect(signedZ(1.2247)).toBe("+1.22");
    expect(signedZ(-0.5)).toBe("-0.50");
    expect(signedZ(0)).toBe("0.00");
  });

  it("describes the spread with its exact figures", () => {
    const stats = spreadStats([10, 20, 30], [10, 10, 10]);
    expect(stats && describeSpread(stats, 3)).toBe(
      "Ratio of a to b over 3 of 3 bars: latest 3.0000, mean 2.0000, SD 0.8165, z +1.22, above +1 SD.",
    );
  });
});

describe("SpreadChart (research spread-chart.md)", () => {
  it("draws the ratio with its mean and SD bands, described in words", () => {
    const { container } = render(<SpreadChart a={[10, 20, 30]} b={[10, 10, 10]} />);
    expect(
      screen.getByRole("img", {
        name: "Ratio of a to b over 3 of 3 bars: latest 3.0000, mean 2.0000, SD 0.8165, z +1.22, above +1 SD.",
      }),
    ).toBeTruthy();
    expect(container.querySelectorAll("[data-band]").length).toBe(3);
    expect(container.querySelector("path")?.getAttribute("d")?.startsWith("M")).toBe(true);
  });

  it("states what is needed when the spread cannot be computed", () => {
    const { container } = render(<SpreadChart a={[1]} b={[1]} />);
    expect(container.textContent).toContain("A ratio spread needs two bars with a non-zero b.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("names its region and emits its md container rule and containerType", () => {
    const { container } = render(<SpreadChart a={[10, 20, 30]} b={[10, 10, 10]} />);
    expect(screen.getByRole("region", { name: "Spread chart" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container spread-chart (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("spread-chart");
  });
});
