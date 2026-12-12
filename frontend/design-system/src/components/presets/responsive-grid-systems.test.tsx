import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResponsiveGridSystems, columnsFor } from "./responsive-grid-systems";

describe("ResponsiveGridSystems (research responsive-grid-systems.md)", () => {
  it("steps one, two and three columns at the 640 and 1024 pixel breakpoints", () => {
    expect(columnsFor(320)).toBe(1);
    expect(columnsFor(640)).toBe(2);
    expect(columnsFor(1024)).toBe(3);
    expect(columnsFor(Number.NaN)).toBe(1);
  });

  it("is a named list whose stated column count follows the width", () => {
    const { rerender } = render(<ResponsiveGridSystems width={1200} label="Cards" />);
    expect(screen.getByRole("list", { name: "Cards" }).getAttribute("data-columns")).toBe("3");
    rerender(<ResponsiveGridSystems width={700} label="Cards" />);
    expect(screen.getByRole("list", { name: "Cards" }).getAttribute("data-columns")).toBe("2");
  });

  it("says so when there are no items and announces loading and errors", () => {
    const { rerender } = render(<ResponsiveGridSystems items={[]} />);
    expect(screen.getByText("No items to show.")).toBeTruthy();
    rerender(<ResponsiveGridSystems loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading items");
    rerender(<ResponsiveGridSystems error="Cards unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Cards unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ResponsiveGridSystems />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container rgrid (min-width: 640px)");
    const root = container.querySelector("[data-rgrid-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
