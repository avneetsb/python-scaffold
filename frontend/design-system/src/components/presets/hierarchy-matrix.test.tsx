import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Heatmaps } from "./heatmaps";
import { SunburstCharts } from "./sunburst-charts";
import { Treemaps } from "./treemaps";
import { heatRange, proportions } from "./prepare-charts";

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

describe("proportions contract", () => {
  it("uses absolute magnitudes and whole-percent shares", () => {
    const out = proportions("Treemap")([3, -1], ["a", "b"]);
    expect(out.description).toBe("Treemap of 2 items, total 4; largest is a at 75%.");
  });

  it("reports no data when the total is zero", () => {
    expect(proportions("Sunburst")([0, 0], []).description).toBe("Sunburst with no data.");
  });
});

describe("Treemaps and SunburstCharts", () => {
  it("name the largest share of the total", () => {
    expect(svgLabel(<Treemaps values={[6, 2]} labels={["Cash", "Cards"]} />)).toContain(
      "Treemap of 2 items, total 8; largest is Cash at 75%.",
    );
    expect(svgLabel(<SunburstCharts values={[1, 1]} labels={["x", "y"]} />)).toContain(
      "largest is x at 50%.",
    );
  });

  it("depend on their input", () => {
    expect(svgLabel(<Treemaps values={[1, 1]} />)).not.toBe(svgLabel(<Treemaps values={[1, 9]} />));
  });
});

describe("heatRange contract and Heatmaps", () => {
  it("names the lowest and highest cells", () => {
    expect(heatRange([4, 9, 1], ["a", "b", "c"]).description).toBe(
      "Heatmap of 3 cells: lowest 1 at c, highest 9 at b.",
    );
  });

  it("renders the described cells", () => {
    expect(svgLabel(<Heatmaps values={[2, 8]} labels={["p", "q"]} />)).toContain(
      "Heatmap of 2 cells: lowest 2 at p, highest 8 at q.",
    );
  });

  it("reports no data for an empty input", () => {
    expect(heatRange([], []).description).toBe("Heatmap with no data.");
  });
});
