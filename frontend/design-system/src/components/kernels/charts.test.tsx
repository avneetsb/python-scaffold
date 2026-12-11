import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Chart } from "./charts";

/**
 * Render tests for the chart kernel. The engine computes real SVG geometry
 * from the supplied data, so each chart type is asserted by the SVG element
 * it produces (rect for bars, circle for line points, path for pie slices).
 */
describe("Chart kernel", () => {
  it("renders bar geometry", () => {
    const { container } = render(<Chart type="bar" data={[1, 2, 3]} title="Bars" />);
    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.querySelectorAll("rect").length).toBeGreaterThan(0);
  });

  it("renders line points", () => {
    const { container } = render(<Chart type="line" data={[1, 4, 2]} />);
    expect(container.querySelectorAll("circle").length).toBeGreaterThan(0);
  });

  it("renders pie slices", () => {
    const { container } = render(<Chart type="pie" data={[3, 1, 2]} />);
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
  });

  it("renders an accessible img with a description", () => {
    const { container } = render(<Chart type="area" data={[1, 2]} description="Area chart" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "Area chart");
  });

  it("renders multi-series lines from series data", () => {
    const { container } = render(
      <Chart
        type="multiLine"
        data={[1, 2]}
        series={[
          { name: "a", data: [1, 2, 3] },
          { name: "b", data: [3, 2, 1] },
        ]}
      />,
    );
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
  });
});
