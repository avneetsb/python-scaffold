import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PivotTables, pivotSums } from "./pivot-tables";

describe("PivotTables (research pivot-tables.md)", () => {
  it("sums per group in first-seen order and treats non-finite amounts as zero", () => {
    expect(
      pivotSums([
        { group: "T", amount: 120 },
        { group: "F", amount: 45 },
        { group: "T", amount: 80 },
        { group: "F", amount: Number.NaN },
      ]),
    ).toEqual([
      { group: "T", total: 200 },
      { group: "F", total: 45 },
    ]);
  });

  it("shows each group total and a grand total", () => {
    render(<PivotTables />);
    const table = screen.getByRole("table", { name: "Spend by category" });
    expect(
      within(table).getByRole("rowheader", { name: "Travel" }).parentElement?.textContent,
    ).toBe("Travel200");
    expect(
      within(table).getByRole("rowheader", { name: "All groups" }).parentElement?.textContent,
    ).toBe("All groups245");
  });

  it("says so when there are no records and announces loading and errors", () => {
    const { rerender } = render(<PivotTables records={[]} />);
    expect(screen.getByText("No records to summarize.")).toBeTruthy();
    rerender(<PivotTables loading />);
    expect(screen.getByRole("status").textContent).toBe("Summarizing records…");
    rerender(<PivotTables error="Records unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Records unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<PivotTables />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container pivot (min-width: 640px)");
    const root = container.querySelector("[data-pivot-tables-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
