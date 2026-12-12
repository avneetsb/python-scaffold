import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarsSchedulers, groupByDay } from "./calendars-schedulers";
import { ExpandableNestedTables, rowTotal } from "./expandable-nested-tables";
import { RibbonToolbars } from "./ribbon-toolbars";
import { VirtualizedTables, visibleWindow } from "./virtualized-tables";

describe("visibleWindow", () => {
  it("draws only the visible rows plus overscan, clamped to the table", () => {
    expect(visibleWindow(0, 100, 20, 10000)).toEqual({ start: 0, end: 7 });
    expect(visibleWindow(2000, 100, 20, 10000)).toEqual({ start: 98, end: 107 });
    expect(visibleWindow(0, 100, 20, 3)).toEqual({ start: 0, end: 3 });
    expect(visibleWindow(0, 100, 20, 0)).toEqual({ start: 0, end: 0 });
  });
});

describe("VirtualizedTables", () => {
  it("renders the window, not all rows", () => {
    render(<VirtualizedTables rows={10000} />);
    expect(screen.getAllByRole("row").length).toBeLessThan(20);
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("10000");
  });
});

describe("rowTotal and ExpandableNestedTables", () => {
  it("totals a row with its descendants", () => {
    expect(
      rowTotal({
        id: "q",
        label: "Q",
        amount: 0,
        children: [
          { id: "a", label: "A", amount: 40 },
          { id: "b", label: "B", amount: 60 },
        ],
      }),
    ).toBe(100);
  });

  it("reveals sub-rows only when the parent is opened", () => {
    render(<ExpandableNestedTables />);
    expect(screen.queryByText("January")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Q1" }));
    expect(screen.getByText("January")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Q1" }).getAttribute("aria-expanded")).toBe("true");
  });
});

describe("groupByDay and CalendarsSchedulers", () => {
  it("orders days and keeps each day's events in given order", () => {
    const g = groupByDay([
      { date: "2026-06-02", title: "Review" },
      { date: "2026-06-01", title: "Kickoff" },
      { date: "2026-06-02", title: "Demo" },
    ]);
    expect([...g.keys()]).toEqual(["2026-06-01", "2026-06-02"]);
    expect(g.get("2026-06-02")).toEqual(["Review", "Demo"]);
  });

  it("shows each day as a section", () => {
    render(<CalendarsSchedulers />);
    expect(screen.getByRole("region", { name: "2026-06-02" })).toBeInTheDocument();
  });
});

describe("RibbonToolbars", () => {
  it("moves focus across groups and reports activation", () => {
    const onActivate = vi.fn();
    render(<RibbonToolbars onActivate={onActivate} />);
    const copy = screen.getByRole("button", { name: "Copy" });
    fireEvent.focus(copy);
    fireEvent.keyDown(copy, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Table" }).getAttribute("tabindex")).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Image" }));
    expect(onActivate).toHaveBeenCalledWith("Image");
  });
});
