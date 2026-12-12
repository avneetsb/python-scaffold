import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GanttCharts, ganttSummary } from "./gantt-charts";

// Gantt preset (ADR-0014, tranche 3): exact summary output, and output that depends on the input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const plan = [
  { label: "Design", start: 0, end: 4 },
  { label: "Build", start: 3, end: 12 },
];

describe("ganttSummary", () => {
  it("reports the overall span and the longest task", () => {
    expect(ganttSummary(plan)).toEqual({
      count: 2,
      span: { start: 0, end: 12, length: 12 },
      longest: { label: "Build", start: 3, end: 12 },
    });
  });

  it("drops tasks that end before they start or have non-finite days", () => {
    const summary = ganttSummary([
      ...plan,
      { label: "Bad", start: 9, end: 2 },
      { label: "NaN", start: Number.NaN, end: 1 },
    ]);
    expect(summary.count).toBe(2);
    expect(summary.longest?.label).toBe("Build");
  });

  it("returns an empty summary for no tasks", () => {
    expect(ganttSummary([])).toEqual({ count: 0, span: null, longest: null });
  });
});

describe("GanttCharts", () => {
  it("describes the task count, span and longest task", () => {
    expect(svgLabel(<GanttCharts tasks={plan} />)).toBe(
      "Gantt chart of 2 tasks over 12 days; longest is Build (9 days).",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<GanttCharts tasks={plan} />)).not.toBe(
      svgLabel(<GanttCharts tasks={[{ label: "Solo", start: 0, end: 1 }]} />),
    );
  });

  it("draws one bar per valid task", () => {
    const { container } = render(<GanttCharts tasks={plan} />);
    expect(container.querySelectorAll("rect")).toHaveLength(2);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<GanttCharts tasks={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});
