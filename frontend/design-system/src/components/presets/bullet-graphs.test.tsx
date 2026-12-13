import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BulletGraphs } from "./bullet-graphs";

// Research bullet-graphs.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the values it is given. Loading and error are announced; no data is an explicit empty state.

describe("BulletGraphs (research bullet-graphs.md)", () => {
  it("names its region and describes the drawn figures", () => {
    render(<BulletGraphs values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />);
    expect(screen.getByRole("region", { name: "Bullet graphs" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Bullet graph of 3 measures from 4 to 9; largest is 9 at Beta.",
    );
  });

  it("changes its drawing when its values change", () => {
    const a = render(<BulletGraphs values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />)
      .container.innerHTML;
    const b = render(<BulletGraphs values={[1, 2, 8]} labels={["Alpha", "Beta", "Gamma"]} />)
      .container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<BulletGraphs />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <BulletGraphs values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} loading />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading bullet graphs…");
    rerender(
      <BulletGraphs
        values={[4, 9, 6]}
        labels={["Alpha", "Beta", "Gamma"]}
        error="Data unavailable"
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(
      <BulletGraphs values={[4, 9, 6]} labels={["Alpha", "Beta", "Gamma"]} />,
    );
    expect(container.querySelector("style")?.textContent).toContain(
      "@container bullet-graphs (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
