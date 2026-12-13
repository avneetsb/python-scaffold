import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WaterfallCharts } from "./waterfall-charts";

// Research waterfall-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("WaterfallCharts (research waterfall-charts.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<WaterfallCharts values={[4, 9, -6]} labels={["Open", "Sales", "Costs"]} />);
    expect(screen.getByRole("region", { name: "Waterfall charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Waterfall of 3 steps: net change 7; largest step 9 at Sales.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<WaterfallCharts values={[4, 9, -6]} labels={["Open", "Sales", "Costs"]} />)
      .container.innerHTML;
    const b = render(<WaterfallCharts values={[1, -2, 8]} labels={["Open", "Sales", "Costs"]} />)
      .container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<WaterfallCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <WaterfallCharts values={[4, 9, -6]} labels={["Open", "Sales", "Costs"]} loading />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading waterfall charts…");
    rerender(
      <WaterfallCharts
        values={[4, 9, -6]}
        labels={["Open", "Sales", "Costs"]}
        error="Data unavailable"
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(
      <WaterfallCharts values={[4, 9, -6]} labels={["Open", "Sales", "Costs"]} />,
    );
    expect(container.querySelector("style")?.textContent).toContain(
      "@container waterfall-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
