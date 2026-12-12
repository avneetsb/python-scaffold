import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SankeyDiagrams, sankeySummary } from "./sankey-diagrams";

// Sankey preset (ADR-0014, tranche 3): exact summary output, and output that depends on the input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const flows = [
  { from: "Coal", to: "Power", value: 30 },
  { from: "Gas", to: "Power", value: 20 },
  { from: "Power", to: "Homes", value: 40 },
];

describe("sankeySummary", () => {
  it("reports flow count, stage count, total and the largest flow", () => {
    expect(sankeySummary(flows)).toEqual({
      flowCount: 3,
      nodeCount: 4,
      total: 90,
      largest: { from: "Power", to: "Homes", value: 40 },
    });
  });

  it("drops self-flows and flows with non-positive or non-finite values", () => {
    const summary = sankeySummary([
      ...flows,
      { from: "A", to: "A", value: 5 },
      { from: "A", to: "B", value: 0 },
      { from: "A", to: "B", value: Number.NaN },
    ]);
    expect(summary.flowCount).toBe(3);
  });

  it("returns an empty summary for no flows", () => {
    expect(sankeySummary([])).toEqual({ flowCount: 0, nodeCount: 0, total: 0, largest: null });
  });
});

describe("SankeyDiagrams", () => {
  it("describes the flows, stages, total and largest flow", () => {
    expect(svgLabel(<SankeyDiagrams flows={flows} />)).toBe(
      "Sankey diagram of 3 flows across 4 stages; total 90; largest flow is Power to Homes at 40.",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<SankeyDiagrams flows={flows} />)).not.toBe(
      svgLabel(<SankeyDiagrams flows={[{ from: "A", to: "B", value: 1 }]} />),
    );
  });

  it("draws one band per valid flow", () => {
    const { container } = render(<SankeyDiagrams flows={flows} />);
    expect(container.querySelectorAll("line")).toHaveLength(3);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<SankeyDiagrams flows={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});
