import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChartPanels } from "./chart-panels";

/**
 * Composition proof: ChartPanels must render the chart kernel's real SVG
 * geometry inside the surface — not the placeholder body the uniform
 * surface wrappers fall back to.
 */
describe("ChartPanels", () => {
  it("composes the chart kernel: bar geometry renders inside the surface", () => {
    const { container } = render(<ChartPanels type="bar" data={[2, 5, 3]} title="Quarterly" />);
    expect(container.querySelector(".ds-surface--chart-panels")).not.toBeNull();
    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.querySelectorAll("rect").length).toBeGreaterThan(0);
  });

  it("passes the title through to the surface heading", () => {
    const { container } = render(<ChartPanels type="line" data={[1, 4, 2]} title="Trend" />);
    expect(container.querySelector(".ds-surface__title")?.textContent).toBe("Trend");
  });
});
