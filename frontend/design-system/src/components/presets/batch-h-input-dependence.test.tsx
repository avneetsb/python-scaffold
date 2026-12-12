import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MaintenanceBanners, isInMaintenanceWindow } from "./maintenance-banners";
import { MasonryGrids, masonryColumns } from "./masonry-grids";
import { MegaMenus } from "./mega-menus";
import { MetricTiles } from "./metric-tiles";
import { Modals } from "./modals";
import { isValidMonth } from "./month-year-pickers";
import { textBudget } from "./multi-line-text-areas";
import { MultiSelectChips } from "./multi-select-chips";

// Batch H of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("MaintenanceBanners depends on its input", () => {
  it("is active from start up to, not including, end", () => {
    expect(isInMaintenanceWindow(5, 5, 10)).toBe(true);
    expect(isInMaintenanceWindow(10, 5, 10)).toBe(false);
    expect(isInMaintenanceWindow(4, 5, 10)).toBe(false);
  });

  it("appears only inside the window it is given", () => {
    const inside = render(<MaintenanceBanners now={6} start={5} end={10} />).container.innerHTML;
    const outside = render(<MaintenanceBanners now={12} start={5} end={10} />).container.innerHTML;
    expect(inside).not.toBe("");
    expect(outside).toBe("");
  });
});

describe("MasonryGrids depends on its input", () => {
  it("places each item in the currently shortest column", () => {
    // Item 0 (height 5) takes column 0; the shorter column 1 then takes items 1, 2 and 3.
    expect(masonryColumns([5, 1, 1, 1], 2)).toEqual([[0], [1, 2, 3]]);
  });

  it("renders different output for different heights", () => {
    const a = render(<MasonryGrids heights={[1, 2]} />).container.innerHTML;
    const b = render(<MasonryGrids heights={[9, 4, 2]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("MegaMenus depends on its input", () => {
  it("opens a group to reveal the links it is given", () => {
    render(<MegaMenus groups={[{ id: "g", title: "Tools", links: ["Compass"] }]} />);
    expect(screen.queryByText("Compass")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tools" }));
    expect(screen.getByText("Compass")).toBeTruthy();
  });
});

describe("MetricTiles depends on its input", () => {
  it("shows the value it is given with its unit", () => {
    const { container } = render(
      <MetricTiles label="Revenue" value={120} unit="k" previous={100} />,
    );
    expect(container.textContent).toContain("120");
    expect(container.textContent).toContain("k");
  });
});

describe("Modals depends on its input", () => {
  it("shows its content only when opened by default", () => {
    render(
      <Modals title="Confirm" defaultOpen>
        Body text
      </Modals>,
    );
    expect(screen.getByText("Body text")).toBeTruthy();
  });

  it("reports each open change", () => {
    const onOpenChange = vi.fn();
    render(
      <Modals title="Confirm" defaultOpen onOpenChange={onOpenChange}>
        Body
      </Modals>,
    );
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("MonthYearPickers depends on its input", () => {
  it("accepts only YYYY-MM with a month from 01 to 12", () => {
    expect(isValidMonth("2026-07")).toBe(true);
    expect(isValidMonth("2026-13")).toBe(false);
    expect(isValidMonth("26-07")).toBe(false);
  });
});

describe("MultiLineTextAreas depends on its input", () => {
  it("reports the characters remaining and whether the limit is exceeded", () => {
    expect(textBudget("hello", 10)).toEqual({ remaining: 5, over: false });
    expect(textBudget("hello world", 5)).toEqual({ remaining: -6, over: true });
  });
});

describe("MultiSelectChips depends on its input", () => {
  it("reports the selection in list order after each change", () => {
    const onChange = vi.fn();
    render(<MultiSelectChips options={["A", "B", "C"]} initial={["C"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "A" }));
    expect(onChange).toHaveBeenLastCalledWith(["A", "C"]);
  });
});
