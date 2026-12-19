import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NetworkNodeGraphs, networkSummary } from "./network-node-graphs";

// Network preset (ADR-0014, tranche 3): exact summary output, and output that depends on the input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const links = [
  { from: "API", to: "DB" },
  { from: "API", to: "Cache" },
  { from: "Worker", to: "DB" },
];

describe("networkSummary", () => {
  it("counts nodes and links and names the most-connected node", () => {
    expect(networkSummary(links)).toEqual({
      nodeCount: 4,
      edgeCount: 3,
      mostConnected: { node: "API", degree: 2 },
      nodes: ["API", "DB", "Cache", "Worker"],
    });
  });

  it("drops self-links and duplicate links", () => {
    const summary = networkSummary([
      ...links,
      { from: "API", to: "API" },
      { from: "API", to: "DB" },
    ]);
    expect(summary.edgeCount).toBe(3);
  });

  it("returns an empty summary for no links", () => {
    expect(networkSummary([])).toEqual({
      nodeCount: 0,
      edgeCount: 0,
      mostConnected: null,
      nodes: [],
    });
  });
});

describe("NetworkNodeGraphs", () => {
  it("describes the graph and its most-connected node", () => {
    expect(svgLabel(<NetworkNodeGraphs edges={links} />)).toBe(
      "Network of 4 nodes and 3 links; most connected is API with 2 links.",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<NetworkNodeGraphs edges={links} />)).not.toBe(
      svgLabel(<NetworkNodeGraphs edges={[{ from: "A", to: "B" }]} />),
    );
  });

  it("draws one line per unique link", () => {
    const { container } = render(<NetworkNodeGraphs edges={links} />);
    expect(container.querySelectorAll("line")).toHaveLength(3);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<NetworkNodeGraphs edges={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});

describe("NetworkNodeGraphs container and states (research network-node-graphs.md)", () => {
  it("names its region and emits its md container rule", () => {
    const { container } = render(<NetworkNodeGraphs edges={[{ from: "Ada", to: "Bo" }]} />);
    expect(screen.getByRole("region", { name: "Network node graphs" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container network-node-graphs (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<NetworkNodeGraphs edges={[{ from: "Ada", to: "Bo" }]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading network node graphs…");
    rerender(<NetworkNodeGraphs edges={[{ from: "Ada", to: "Bo" }]} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });
});
