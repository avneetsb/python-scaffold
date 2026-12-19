import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MetricTiles } from "./metric-tiles";

describe("MetricTiles (research metric-tiles.md)", () => {
  it("is a region named by its label showing the value with its unit", () => {
    render(<MetricTiles label="Revenue" value={120} unit="k" previous={100} />);
    expect(screen.getByRole("region", { name: "Revenue" })).toBeTruthy();
    expect(screen.getByText("120 k")).toBeTruthy();
  });

  it("shows the signed change from the previous period as text, with the direction on the region", () => {
    const { container, rerender } = render(<MetricTiles value={120} previous={100} />);
    expect(screen.getByText("+20%")).toBeTruthy();
    expect(container.querySelector("section")?.getAttribute("data-direction")).toBe("up");
    rerender(<MetricTiles value={80} previous={100} />);
    expect(screen.getByText("−20%")).toBeTruthy();
  });

  it("states that no value is recorded when the value is missing", () => {
    render(<MetricTiles value={null} previous={100} />);
    expect(screen.getByText("No value yet.")).toBeTruthy();
    expect(screen.queryByText(/Down|Up/)).toBeNull();
  });

  it("announces loading and error instead of the value", () => {
    const { rerender } = render(<MetricTiles loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<MetricTiles error="Metric unavailable." />);
    expect(screen.getByRole("alert").textContent).toBe("Metric unavailable.");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MetricTiles />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container metric (min-width: 640px)");
    const root = container.querySelector("[data-metric-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
