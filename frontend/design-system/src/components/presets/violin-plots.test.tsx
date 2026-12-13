import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ViolinPlots } from "./violin-plots";

// Research violin-plots.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("ViolinPlots (research violin-plots.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<ViolinPlots values={[4, 9, 6, 2, 7]} labels={["Latency"]} />);
    expect(screen.getByRole("region", { name: "Violin plots" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Violin plot of 5 values: median 6, range 2 to 9.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<ViolinPlots values={[4, 9, 6, 2, 7]} labels={["Latency"]} />).container
      .innerHTML;
    const b = render(<ViolinPlots values={[1, 2, 3, 20, 5]} labels={["Latency"]} />).container
      .innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<ViolinPlots />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <ViolinPlots values={[4, 9, 6, 2, 7]} labels={["Latency"]} loading />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading violin plots…");
    rerender(
      <ViolinPlots values={[4, 9, 6, 2, 7]} labels={["Latency"]} error="Data unavailable" />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<ViolinPlots values={[4, 9, 6, 2, 7]} labels={["Latency"]} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container violin-plots (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
