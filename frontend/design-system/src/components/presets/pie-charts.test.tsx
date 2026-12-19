import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PieCharts } from "./pie-charts";

// Research pie-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("PieCharts (research pie-charts.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<PieCharts values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />);
    expect(screen.getByRole("region", { name: "Pie charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Pie chart of 3 slices, total 19; largest is Beta at 47%.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<PieCharts values={[1, 2, 3]} />).container.innerHTML;
    const b = render(<PieCharts values={[9, 1, 4]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<PieCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<PieCharts values={[4, 9, 6]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading pie charts…");
    rerender(<PieCharts values={[4, 9, 6]} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<PieCharts values={[4, 9, 6]} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container pie-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
