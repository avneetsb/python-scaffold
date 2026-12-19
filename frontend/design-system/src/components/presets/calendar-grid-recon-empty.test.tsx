import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarsSchedulers } from "./calendars-schedulers";
import { columnsFor } from "./responsive-grid-systems";
import { ResponsiveGridSystems } from "./responsive-grid-systems";
import { ReconciliationSplitViews } from "./reconciliation-split-views";

/** State matrix: empty schedules, grids, and reconciliations say so; column count follows the width. */
describe("calendar, grid, and reconciliation states", () => {
  it("says so when nothing is scheduled", () => {
    render(<CalendarsSchedulers events={[]} label="Schedule" />);
    expect(screen.getByText("No events scheduled.")).toBeTruthy();
  });

  it("says so when a grid has no items", () => {
    render(<ResponsiveGridSystems items={[]} label="Cards" />);
    expect(screen.getByText("No items to show.")).toBeTruthy();
  });

  it("steps the column count with the viewport width", () => {
    expect(columnsFor(500)).toBe(1);
    expect(columnsFor(800)).toBe(2);
    expect(columnsFor(1200)).toBe(3);
  });

  it("says so when there is nothing to reconcile", () => {
    render(<ReconciliationSplitViews rows={[]} label="Reconciliation" />);
    expect(screen.getByText("Nothing to reconcile.")).toBeTruthy();
  });
});
