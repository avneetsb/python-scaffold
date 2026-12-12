import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { KPICards, kpiChange } from "./kpi-cards";

describe("KPICards (research kpi-cards.md)", () => {
  it("is a region named by its label with the headline number", () => {
    render(<KPICards label="Revenue" value={1200} previous={1000} />);
    expect(screen.getByRole("region", { name: "Revenue" })).toBeTruthy();
    expect(screen.getByText("1200")).toBeTruthy();
  });

  it("states the direction in words with the percentage", () => {
    const { container } = render(<KPICards value={800} previous={1000} />);
    expect(container.querySelector("section")?.getAttribute("data-direction")).toBe("down");
    expect(screen.getByText("Down 20%")).toBeTruthy();
  });

  it("states that no value is recorded when the value is missing", () => {
    render(<KPICards value={null} previous={1000} />);
    expect(screen.getByText("No value yet.")).toBeTruthy();
  });

  it("announces loading and error instead of the number", () => {
    const { rerender } = render(<KPICards loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<KPICards error="Revenue unavailable." />);
    expect(screen.getByRole("alert").textContent).toBe("Revenue unavailable.");
    expect(screen.queryByText("1200")).toBeNull();
  });

  it("computes a signed whole-percentage change", () => {
    expect(kpiChange(1200, 1000)).toEqual({ percent: 20, direction: "up" });
    expect(kpiChange(800, 1000)).toEqual({ percent: -20, direction: "down" });
    expect(kpiChange(5, 0)).toEqual({ percent: null, direction: "flat" });
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<KPICards />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container kpi (min-width: 640px)");
    const root = container.querySelector("[data-kpi-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
