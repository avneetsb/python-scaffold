import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ScatterPlots } from "./scatter-plots";

// Research scatter-plots.md: the region is named, the plot is described with the range of each axis, and the
// drawing depends on the pairs it is given. Non-finite pairs are dropped before drawing.

const pairs = [
  { x: 1, y: 2 },
  { x: 2, y: 5 },
  { x: 3, y: 9 },
];

describe("ScatterPlots (research scatter-plots.md)", () => {
  it("names its region and describes the range of each axis", () => {
    render(<ScatterPlots pairs={pairs} labels={["A", "B", "C"]} />);
    expect(screen.getByRole("region", { name: "Scatter plots" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Scatter plot of 3 points: x from 1 to 3, y from 2 to 9.",
    );
  });

  it("changes its drawing when its pairs change", () => {
    const a = render(<ScatterPlots pairs={pairs} />).container.innerHTML;
    const b = render(<ScatterPlots pairs={[{ x: 1, y: 1 }]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<ScatterPlots pairs={[{ x: Number.NaN, y: 1 }]} />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<ScatterPlots pairs={pairs} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading scatter plots…");
    rerender(<ScatterPlots pairs={pairs} error="Points unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Points unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<ScatterPlots pairs={pairs} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container scatter-plots (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
