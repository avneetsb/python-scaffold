import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GaugeCharts } from "./gauge-charts";

// Research gauge-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("GaugeCharts (research gauge-charts.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<GaugeCharts values={[42]} labels={["Load"]} />);
    expect(screen.getByRole("region", { name: "Gauge charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Gauge reading 42% of the 0 to 100 range.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<GaugeCharts values={[42]} labels={["Load"]} />).container.innerHTML;
    const b = render(<GaugeCharts values={[77]} labels={["Load"]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<GaugeCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<GaugeCharts values={[42]} labels={["Load"]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading gauge charts…");
    rerender(<GaugeCharts values={[42]} labels={["Load"]} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<GaugeCharts values={[42]} labels={["Load"]} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container gauge-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
