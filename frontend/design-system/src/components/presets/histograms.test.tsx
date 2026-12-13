import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Histograms } from "./histograms";

// Research histograms.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("Histograms (research histograms.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<Histograms values={[1, 2, 2, 3, 8, 9]} labels={[]} />);
    expect(screen.getByRole("region", { name: "Histograms" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Histogram of 6 values in 5 bins; the fullest bin holds 3.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<Histograms values={[1, 2, 2, 3, 8, 9]} labels={[]} />).container.innerHTML;
    const b = render(<Histograms values={[5, 5, 5, 6, 6, 7]} labels={[]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<Histograms />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<Histograms values={[1, 2, 2, 3, 8, 9]} labels={[]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading histograms…");
    rerender(<Histograms values={[1, 2, 2, 3, 8, 9]} labels={[]} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<Histograms values={[1, 2, 2, 3, 8, 9]} labels={[]} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container histograms (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
