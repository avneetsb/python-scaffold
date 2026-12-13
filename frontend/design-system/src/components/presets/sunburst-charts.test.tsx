import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SunburstCharts } from "./sunburst-charts";

// Research sunburst-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("SunburstCharts (research sunburst-charts.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<SunburstCharts values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />);
    expect(screen.getByRole("region", { name: "Sunburst charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Sunburst of 3 items, total 19; largest is Beta at 47%.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<SunburstCharts values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />)
      .container.innerHTML;
    const b = render(<SunburstCharts values={[1, 2, 8]} labels={["Alpha", "Beta", "Gamma"]} />)
      .container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<SunburstCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <SunburstCharts values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} loading />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading sunburst charts…");
    rerender(
      <SunburstCharts
        values={[4, 9, 6]}
        labels={["Alpha", "Beta", "Gamma"]}
        error="Data unavailable"
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(
      <SunburstCharts values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />,
    );
    expect(container.querySelector("style")?.textContent).toContain(
      "@container sunburst-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
