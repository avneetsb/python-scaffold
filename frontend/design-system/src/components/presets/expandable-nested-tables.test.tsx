import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ExpandableNestedTables, rowTotal } from "./expandable-nested-tables";

describe("ExpandableNestedTables (research expandable-nested-tables.md)", () => {
  it("totals a row with its descendants and ignores non-finite amounts", () => {
    expect(
      rowTotal({
        id: "q",
        label: "Q",
        amount: 5,
        children: [
          { id: "a", label: "A", amount: 10 },
          { id: "b", label: "B", amount: Number.NaN },
        ],
      }),
    ).toBe(15);
  });

  it("reveals sub-rows only when the parent is opened, and sets aria-expanded to match", () => {
    render(<ExpandableNestedTables />);
    expect(screen.queryByText("January")).toBeNull();
    const q1 = screen.getByRole("button", { name: "Q1" });
    expect(q1.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(q1);
    expect(screen.getByText("January")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Q1" }).getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Q1" }));
    expect(screen.queryByText("January")).toBeNull();
  });

  it("shows the parent total beneath its children", () => {
    render(<ExpandableNestedTables label="Quarters" />);
    const q1Row = screen.getByRole("button", { name: "Q1" }).closest("tr");
    expect(q1Row?.textContent).toBe("Q1100");
  });

  it("names the table by its label and says so when there are no rows", () => {
    const { rerender } = render(<ExpandableNestedTables label="Quarters" />);
    expect(screen.getByRole("table", { name: "Quarters" })).toBeTruthy();
    rerender(<ExpandableNestedTables rows={[]} label="Quarters" />);
    expect(screen.getByText("No rows to show.")).toBeTruthy();
  });

  it("announces loading and errors", () => {
    const { rerender } = render(<ExpandableNestedTables loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading rows…");
    rerender(<ExpandableNestedTables error="Rows unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Rows unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ExpandableNestedTables />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container nested (min-width: 640px)");
    const root = container.querySelector("[data-expandable-nested-tables-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
