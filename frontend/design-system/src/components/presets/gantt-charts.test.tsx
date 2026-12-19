import { render, screen } from "@testing-library/react";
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

describe("GanttCharts frame and states (research gantt-charts.md)", () => {
  it("names its region and states loading and error in place of the chart", () => {
    const { rerender } = render(<GanttCharts tasks={plan} title="Plan" />);
    expect(screen.getByRole("region", { name: "Plan" })).toBeTruthy();
    rerender(<GanttCharts tasks={plan} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading gantt charts…");
    expect(screen.queryByRole("img")).toBeNull();
    rerender(<GanttCharts tasks={plan} error="Schedule unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Schedule unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<GanttCharts tasks={plan} />);
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("gantt-charts");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container gantt-charts (min-width: 640px)",
    );
  });
});
