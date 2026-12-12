import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ariaSortFor, DataTables, sortRows } from "./data-tables";
import { RibbonToolbars } from "./ribbon-toolbars";
import { visibleWindow, VirtualizedTables } from "./virtualized-tables";

/** State matrix: empty data says so; sorted order and the visible window depend on their input. */
describe("data table, virtual table, and ribbon states", () => {
  it("keeps the header and says so when a table has no rows", () => {
    render(<DataTables columns={["Name"]} rows={[]} />);
    expect(screen.getByText("No rows to show.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Name" })).toBeTruthy();
  });

  it("sorts numbers numerically and reports the active direction", () => {
    expect(
      sortRows(
        [
          ["a", "10"],
          ["b", "9"],
        ],
        1,
        "asc",
      ).map((r) => r[0]),
    ).toEqual(["b", "a"]);
    expect(ariaSortFor({ column: 1, direction: "desc" }, 1)).toBe("descending");
    expect(ariaSortFor({ column: 1, direction: "desc" }, 0)).toBe("none");
  });

  it("says so when there are no records", () => {
    render(<VirtualizedTables rows={0} />);
    expect(screen.getByText("No records.")).toBeTruthy();
  });

  it("draws only the rows in the viewport window", () => {
    expect(visibleWindow(0, 100, 20, 1000)).toEqual({ start: 0, end: 7 });
    expect(visibleWindow(400, 100, 20, 1000)).toEqual({ start: 18, end: 27 });
  });

  it("says so when a ribbon has no tools", () => {
    render(<RibbonToolbars groups={[]} />);
    expect(screen.getByText("No tools available.")).toBeTruthy();
  });

  it("reports the tool activated", () => {
    const seen: string[] = [];
    render(
      <RibbonToolbars
        groups={[{ name: "Home", tools: ["Paste"] }]}
        onActivate={(t) => seen.push(t)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Paste" }));
    expect(seen).toEqual(["Paste"]);
  });
});
