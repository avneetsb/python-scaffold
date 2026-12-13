import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AreaCharts } from "./area-charts";

// Research area-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("AreaCharts (research area-charts.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<AreaCharts values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />);
    expect(screen.getByRole("region", { name: "Area charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Area chart of 3 values: total 19, largest 9 at Beta.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<AreaCharts values={[1, 2, 3]} />).container.innerHTML;
    const b = render(<AreaCharts values={[9, 1, 4]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<AreaCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<AreaCharts values={[4, 9, 6]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading area charts…");
    rerender(<AreaCharts values={[4, 9, 6]} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<AreaCharts values={[4, 9, 6]} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container area-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
