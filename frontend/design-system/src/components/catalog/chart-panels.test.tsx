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

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ChartPanels type="bar" data={[2, 5, 3]} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container chart-panels (min-width: 640px)");
    const root = container.querySelector("[data-cp-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("chart-panels");
  });

  it("maps chart text and gridlines to theme tokens, not fixed greys", () => {
    const { container } = render(<ChartPanels type="bar" data={[2, 5, 3]} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("fill: var(--ds-text-muted)");
    expect(style).toContain("stroke: var(--ds-border)");
  });
});
