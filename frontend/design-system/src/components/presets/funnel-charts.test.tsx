import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FunnelCharts } from "./funnel-charts";

// Research funnel-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("FunnelCharts (research funnel-charts.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<FunnelCharts values={[100, 40, 10]} labels={["Visit", "Cart", "Buy"]} />);
    expect(screen.getByRole("region", { name: "Funnel charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Funnel of 3 stages: Visit 100% of first, 100% of previous; Cart 40% of first, 40% of previous; Buy 10% of first, 25% of previous.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<FunnelCharts values={[100, 40, 10]} labels={["Visit", "Cart", "Buy"]} />)
      .container.innerHTML;
    const b = render(<FunnelCharts values={[100, 90, 10]} labels={["Visit", "Cart", "Buy"]} />)
      .container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<FunnelCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <FunnelCharts values={[100, 40, 10]} labels={["Visit", "Cart", "Buy"]} loading />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading funnel charts…");
    rerender(
      <FunnelCharts
        values={[100, 40, 10]}
        labels={["Visit", "Cart", "Buy"]}
        error="Data unavailable"
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(
      <FunnelCharts values={[100, 40, 10]} labels={["Visit", "Cart", "Buy"]} />,
    );
    expect(container.querySelector("style")?.textContent).toContain(
      "@container funnel-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
