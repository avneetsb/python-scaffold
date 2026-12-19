import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Flowcharts, flowSummary } from "./flowcharts";

// Flowchart preset (ADR-0014, tranche 3): exact summary output, and output that depends on the input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const flow = [
  { from: "Start", to: "Check" },
  { from: "Check", to: "Ship" },
  { from: "Check", to: "Fix" },
];

describe("flowSummary", () => {
  it("reports steps, transitions, starts and ends", () => {
    expect(flowSummary(flow)).toEqual({
      stepCount: 4,
      transitionCount: 3,
      starts: ["Start"],
      ends: ["Ship", "Fix"],
    });
  });

  it("drops self-transitions and duplicate transitions", () => {
    const summary = flowSummary([
      ...flow,
      { from: "Start", to: "Start" },
      { from: "Start", to: "Check" },
    ]);
    expect(summary.transitionCount).toBe(3);
  });

  it("returns an empty summary for no transitions", () => {
    expect(flowSummary([])).toEqual({ stepCount: 0, transitionCount: 0, starts: [], ends: [] });
  });
});

describe("Flowcharts", () => {
  it("describes the steps, transitions, starts and ends", () => {
    expect(svgLabel(<Flowcharts transitions={flow} />)).toBe(
      "Flowchart of 4 steps and 3 transitions; starts at Start; ends at Ship, Fix.",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<Flowcharts transitions={flow} />)).not.toBe(
      svgLabel(<Flowcharts transitions={[{ from: "A", to: "B" }]} />),
    );
  });

  it("draws one arrow per valid transition", () => {
    const { container } = render(<Flowcharts transitions={flow} />);
    expect(container.querySelectorAll("line")).toHaveLength(3);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<Flowcharts transitions={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});

describe("Flowcharts container and states (research flowcharts.md)", () => {
  it("names its region and emits its md container rule", () => {
    const { container } = render(<Flowcharts transitions={[{ from: "Start", to: "Review" }]} />);
    expect(screen.getByRole("region", { name: "Flowcharts" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container flowcharts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <Flowcharts transitions={[{ from: "Start", to: "Review" }]} loading />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading flowcharts…");
    rerender(
      <Flowcharts transitions={[{ from: "Start", to: "Review" }]} error="Data unavailable" />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });
});
