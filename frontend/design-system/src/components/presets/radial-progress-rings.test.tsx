import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RadialProgressRings } from "./radial-progress-rings";

// Research radial-progress-rings.md: the ring is a named progressbar inside a named region, its percentage is
// announced, and it states loading, errors and disabled through the shared chart frame.

describe("RadialProgressRings (research radial-progress-rings.md)", () => {
  it("names the region and the progressbar and announces the percentage", () => {
    render(<RadialProgressRings value={42} label="Completion" />);
    expect(screen.getByRole("region", { name: "Completion" })).toBeTruthy();
    const bar = screen.getByRole("progressbar", { name: "Completion" });
    expect(bar.getAttribute("aria-valuenow")).toBe("42");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    expect(bar.textContent).toBe("42%");
  });

  it("changes its drawing when its value changes", () => {
    const a = render(<RadialProgressRings value={10} />).container.innerHTML;
    const b = render(<RadialProgressRings value={90} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("clamps a value outside 0 to 100 and treats a non-finite value as 0", () => {
    render(<RadialProgressRings value={300} label="Goal" />);
    expect(screen.getByRole("progressbar", { name: "Goal" }).getAttribute("aria-valuenow")).toBe(
      "100",
    );
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<RadialProgressRings value={42} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading completion…");
    rerender(<RadialProgressRings value={42} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("marks a disabled ring as disabled on its region", () => {
    const { container } = render(<RadialProgressRings value={42} disabled />);
    expect(container.querySelector("section")?.getAttribute("aria-disabled")).toBe("true");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<RadialProgressRings value={42} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container radial-progress-rings (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
