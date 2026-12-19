import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { DataTables, sortRows } from "./data-tables";

describe("DataTables (research data-tables.md)", () => {
  it("sorts numeric-looking cells as numbers and the rest as text", () => {
    expect(
      sortRows(
        [
          ["b", "10"],
          ["a", "9"],
        ],
        1,
        "asc",
      ),
    ).toEqual([
      ["a", "9"],
      ["b", "10"],
    ]);
  });

  it("sorts rows when a header is clicked and reverses on the second click", () => {
    render(<DataTables label="Expenses" />);
    const amount = screen.getByRole("columnheader", { name: "Amount" });
    fireEvent.click(within(amount).getByRole("button", { name: "Amount" }));
    expect(amount.getAttribute("aria-sort")).toBe("ascending");
    expect(screen.getAllByRole("cell")[1]?.textContent).toBe("90");
    fireEvent.click(within(amount).getByRole("button", { name: "Amount" }));
    expect(amount.getAttribute("aria-sort")).toBe("descending");
    expect(screen.getAllByRole("cell")[1]?.textContent).toBe("1200");
  });

  it("names the table by its label and marks no column sorted before a click", () => {
    render(<DataTables label="Expenses" />);
    expect(screen.getByRole("table", { name: "Expenses" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Name" }).getAttribute("aria-sort")).toBe(
      "none",
    );
  });

  it("keeps the header and says so when there are no rows", () => {
    render(<DataTables columns={["Name"]} rows={[]} />);
    expect(screen.getByText("No rows to show.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Name" })).toBeTruthy();
  });

  it("announces loading and errors instead of the table", () => {
    const { rerender } = render(<DataTables loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading rows…");
    rerender(<DataTables error="Rows unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Rows unavailable");
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("disables the sort buttons when disabled", () => {
    render(<DataTables disabled />);
    expect((screen.getByRole("button", { name: "Name" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DataTables />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container datatables (min-width: 640px)");
    const root = container.querySelector("[data-data-tables-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
