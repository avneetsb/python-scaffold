import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { VolumePane } from "./volume-pane";

// Research volume-pane.md: one column per valid bar, sized by volume, with the direction in words on each. Volume is a
// count, so the total is an exact integer sum. Fixture volumes 500, 300, 400: total 1200, largest 500 at 09:30.

const bars = [
  { label: "09:30", open: 10000, high: 10100, low: 9950, close: 10050, volume: 500 },
  { label: "09:31", open: 10050, high: 10120, low: 10000, close: 10010, volume: 300 },
  { label: "09:32", open: 10010, high: 10080, low: 9990, close: 10070, volume: 400 },
];

describe("VolumePane (research volume-pane.md)", () => {
  it("describes the exact total and the largest volume with its bar", () => {
    render(<VolumePane bars={bars} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Volume of 3 bars (0 rejected): total 1200, largest 500 at 09:30.",
    );
  });

  it("draws one column per bar, marking a rise and a fall in its data attributes", () => {
    const { container } = render(<VolumePane bars={bars} />);
    expect(container.querySelectorAll("[data-bar-index]")).toHaveLength(3);
    expect(container.querySelectorAll('[data-direction="up"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-direction="down"]')).toHaveLength(1);
    expect(container.querySelector('[data-bar-index="1"] title')?.textContent).toBe(
      "09:31, down: volume 300",
    );
  });

  it("names its region and states the empty state with no bars", () => {
    const { container } = render(<VolumePane />);
    expect(screen.getByRole("region", { name: "Volume pane" })).toBeTruthy();
    expect(container.textContent).toContain("No data to chart.");
  });

  it("sets an inline-size container named volume-pane at the md breakpoint", () => {
    const { container } = render(<VolumePane bars={bars} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container volume-pane (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("volume-pane");
  });
});
