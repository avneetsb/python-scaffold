import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Heatmaps } from "./heatmaps";

// Research heatmaps.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("Heatmaps (research heatmaps.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<Heatmaps values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />);
    expect(screen.getByRole("region", { name: "Heatmaps" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Heatmap of 3 cells: lowest 4 at Alpha, highest 9 at Beta.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<Heatmaps values={[1, 2, 3]} />).container.innerHTML;
    const b = render(<Heatmaps values={[9, 1, 4]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<Heatmaps />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<Heatmaps values={[4, 9, 6]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading heatmaps…");
    rerender(<Heatmaps values={[4, 9, 6]} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<Heatmaps values={[4, 9, 6]} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container heatmaps (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
