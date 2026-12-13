import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarHeatmaps } from "./calendar-heatmaps";

// Calendar heatmap (ADR-0014, tranche 6): the shading is computed from the supplied days, not fixed.

function levels(ui: React.ReactElement): string[] {
  const { container } = render(ui);
  return Array.from(container.querySelectorAll("[data-level]")).map(
    (el) => el.getAttribute("data-level") ?? "",
  );
}

describe("CalendarHeatmaps input dependence", () => {
  it("shades relative to the busiest supplied day", () => {
    expect(
      levels(
        <CalendarHeatmaps
          days={[
            { date: "2026-07-01", count: 1 },
            { date: "2026-07-02", count: 4 },
          ]}
        />,
      ),
    ).toEqual(["1", "4"]);
  });

  it("changes its output when the input changes", () => {
    const a = levels(
      <CalendarHeatmaps
        days={[
          { date: "d1", count: 2 },
          { date: "d2", count: 8 },
        ]}
      />,
    );
    const b = levels(
      <CalendarHeatmaps
        days={[
          { date: "d1", count: 8 },
          { date: "d2", count: 2 },
        ]}
      />,
    );
    expect(a).not.toEqual(b);
  });
});

describe("CalendarHeatmaps frame (research calendar-heatmaps.md)", () => {
  it("names its grid region, shades each day with a token fill, and lays cells out in weeks", () => {
    const { container } = render(
      <CalendarHeatmaps
        days={Array.from({ length: 8 }, (_, i) => ({ date: `d${i}`, count: i }))}
      />,
    );
    expect(screen.getByRole("region", { name: "Activity" })).toBeTruthy();
    expect(container.querySelectorAll('[role="row"]')).toHaveLength(2);
    const busiest = screen.getByRole("gridcell", { name: "d7: 7" });
    expect(busiest.getAttribute("style")).toContain("var(--ds-color-brand-700)");
  });

  it("states loading and errors, and the empty state when there are no days", () => {
    const { rerender } = render(<CalendarHeatmaps loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading activity…");
    rerender(<CalendarHeatmaps error="Activity unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Activity unavailable");
    rerender(<CalendarHeatmaps days={[]} />);
    expect(screen.getByText("No data to chart.")).toBeTruthy();
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<CalendarHeatmaps />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container calendar-heatmaps (min-width: 640px)",
    );
  });
});
