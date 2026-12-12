import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { visibleWindow, VirtualizedTables } from "./virtualized-tables";

describe("VirtualizedTables (research virtualized-tables.md)", () => {
  it("draws the visible rows plus overscan, clamped to the table", () => {
    expect(visibleWindow(0, 100, 20, 10000)).toEqual({ start: 0, end: 7 });
    expect(visibleWindow(2000, 100, 20, 10000)).toEqual({ start: 98, end: 107 });
    expect(visibleWindow(0, 100, 20, 3)).toEqual({ start: 0, end: 3 });
    expect(visibleWindow(0, 100, 20, 0)).toEqual({ start: 0, end: 0 });
  });

  it("renders the window, not all rows, and reports the full row count", () => {
    render(<VirtualizedTables rows={10000} label="Records" />);
    expect(screen.getAllByRole("row").length).toBeLessThan(20);
    const table = screen.getByRole("table", { name: "Records" });
    expect(table.getAttribute("aria-rowcount")).toBe("10000");
    expect(table.getAttribute("data-window")).toBe("0-12");
  });

  it("moves the window when the viewport scrolls", () => {
    render(<VirtualizedTables rows={10000} scrollTop={2000} viewportHeight={100} />);
    expect(screen.getByRole("table").getAttribute("data-window")).toBe("98-107");
    expect(screen.getByText("Row 99")).toBeInTheDocument();
  });

  it("says so when there are no records and announces loading and errors", () => {
    const { rerender } = render(<VirtualizedTables rows={0} />);
    expect(screen.getByText("No records.")).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
    rerender(<VirtualizedTables loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading records…");
    rerender(<VirtualizedTables error="Records unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Records unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<VirtualizedTables />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container virtualized (min-width: 640px)");
    const root = container.querySelector("[data-virtualized-tables-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
