import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OrgCharts, orgSummary } from "./org-charts";

// Org-chart preset (ADR-0014, tranche 3): exact summary output, and output that depends on the input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const team = [
  { name: "Ada", manager: null },
  { name: "Bo", manager: "Ada" },
  { name: "Cy", manager: "Ada" },
  { name: "Di", manager: "Bo" },
];

describe("orgSummary", () => {
  it("reports people, roots, depth and the broadest manager", () => {
    expect(orgSummary(team)).toEqual({
      memberCount: 4,
      roots: ["Ada"],
      depth: 3,
      broadest: { name: "Ada", reports: 2 },
    });
  });

  it("drops members whose manager is unknown", () => {
    const summary = orgSummary([...team, { name: "Ed", manager: "Nobody" }]);
    expect(summary.memberCount).toBe(4);
  });

  it("returns an empty summary for no members", () => {
    expect(orgSummary([])).toEqual({ memberCount: 0, roots: [], depth: 0, broadest: null });
  });
});

describe("OrgCharts", () => {
  it("describes the team, depth and broadest manager", () => {
    expect(svgLabel(<OrgCharts members={team} />)).toBe(
      "Org chart of 4 people; 1 top-level; depth 3; Ada has the most direct reports (2).",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<OrgCharts members={team} />)).not.toBe(
      svgLabel(<OrgCharts members={[{ name: "Solo", manager: null }]} />),
    );
  });

  it("indents members by their depth in the reporting line", () => {
    const { container } = render(<OrgCharts members={team} />);
    const xs = Array.from(container.querySelectorAll("text")).map((t) => t.getAttribute("x"));
    expect(xs).toEqual(["8", "24", "24", "40"]);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<OrgCharts members={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});

describe("OrgCharts container and states (research org-charts.md)", () => {
  it("names its region and emits its md container rule", () => {
    const { container } = render(
      <OrgCharts
        members={[
          { name: "Ada", manager: null },
          { name: "Bo", manager: "Ada" },
        ]}
      />,
    );
    expect(screen.getByRole("region", { name: "Org charts" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container org-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <OrgCharts
        members={[
          { name: "Ada", manager: null },
          { name: "Bo", manager: "Ada" },
        ]}
        loading
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading org charts…");
    rerender(
      <OrgCharts
        members={[
          { name: "Ada", manager: null },
          { name: "Bo", manager: "Ada" },
        ]}
        error="Data unavailable"
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });
});
