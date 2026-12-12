import { render } from "@testing-library/react";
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
