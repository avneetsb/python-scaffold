import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DepthCharts } from "./depth-charts";

// Research depth-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("DepthCharts (research depth-charts.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<DepthCharts values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />);
    expect(screen.getByRole("region", { name: "Depth charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Depth chart of 3 levels: cumulative depth 19 at the last level.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<DepthCharts values={[1, 2, 3]} />).container.innerHTML;
    const b = render(<DepthCharts values={[9, 1, 4]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<DepthCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<DepthCharts values={[4, 9, 6]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading depth charts…");
    rerender(<DepthCharts values={[4, 9, 6]} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<DepthCharts values={[4, 9, 6]} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container depth-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
