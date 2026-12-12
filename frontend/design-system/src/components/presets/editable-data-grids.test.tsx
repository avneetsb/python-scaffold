import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { commitNumber, EditableDataGrids } from "./editable-data-grids";

describe("EditableDataGrids (research editable-data-grids.md)", () => {
  it("accepts a finite number and keeps the value for anything else", () => {
    expect(commitNumber(" 42 ", 10)).toBe(42);
    expect(commitNumber("", 10)).toBe(10);
    expect(commitNumber("ten", 10)).toBe(10);
  });

  it("commits a valid edit on blur and reports the index and value", () => {
    const onCommit = vi.fn();
    render(<EditableDataGrids initial={[10]} onCommit={onCommit} />);
    const cell = screen.getByRole("textbox", { name: "Quantities row 1" });
    fireEvent.change(cell, { target: { value: "25" } });
    fireEvent.blur(cell);
    expect(onCommit).toHaveBeenCalledWith(0, 25);
    expect(cell.getAttribute("aria-invalid")).toBe("false");
  });

  it("commits on Enter", () => {
    const onCommit = vi.fn();
    render(<EditableDataGrids initial={[10]} onCommit={onCommit} />);
    const cell = screen.getByRole("textbox", { name: "Quantities row 1" });
    fireEvent.change(cell, { target: { value: "7" } });
    fireEvent.keyDown(cell, { key: "Enter" });
    expect(onCommit).toHaveBeenCalledWith(0, 7);
  });

  it("rejects a non-numeric edit: flags the cell, names the error and keeps the value", () => {
    const onCommit = vi.fn();
    render(<EditableDataGrids initial={[10]} onCommit={onCommit} />);
    const cell = screen.getByRole("textbox", { name: "Quantities row 1" });
    fireEvent.change(cell, { target: { value: "ten" } });
    fireEvent.blur(cell);
    expect(onCommit).not.toHaveBeenCalled();
    expect(cell.getAttribute("aria-invalid")).toBe("true");
    const describedBy = cell.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)?.textContent).toContain("the value was kept");
  });

  it("names the grid by its label and exposes a Quantity column header", () => {
    render(<EditableDataGrids label="Quantities" />);
    expect(screen.getByRole("table", { name: "Quantities" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Quantity" })).toBeTruthy();
  });

  it("says so when there is nothing to edit and announces loading and errors", () => {
    const { rerender } = render(<EditableDataGrids initial={[]} />);
    expect(screen.getByText("No quantities to edit.")).toBeTruthy();
    rerender(<EditableDataGrids loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading quantities…");
    rerender(<EditableDataGrids error="Quantities unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Quantities unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<EditableDataGrids />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container editable (min-width: 640px)");
    const root = container.querySelector("[data-editable-data-grids-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
