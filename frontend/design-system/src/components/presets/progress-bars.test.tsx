import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProgressBars, clampProgress } from "./progress-bars";

describe("ProgressBars (research progress-bars.md)", () => {
  it("clamps the value to 0 to 100", () => {
    expect(clampProgress(-5)).toBe(0);
    expect(clampProgress(140)).toBe(100);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(42)).toBe(42);
  });

  it("is a progressbar named by its label and reports the clamped value", () => {
    render(<ProgressBars value={250} label="Export" />);
    const bar = screen.getByRole("progressbar", { name: "Export" });
    expect(bar.getAttribute("aria-valuenow")).toBe("100");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
  });

  it("states the percent in words as well as in the bar", () => {
    const { container } = render(<ProgressBars value={42} />);
    expect(container.querySelector("[data-progress-value]")?.textContent).toBe("42%");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("42%");
  });

  it("starts at zero when no progress has been made", () => {
    const { container } = render(<ProgressBars value={Number.NaN} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0");
    expect(container.querySelector("[data-percent]")?.getAttribute("data-percent")).toBe("0");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ProgressBars value={10} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container progress (min-width: 640px)");
    const root = container.querySelector("[data-progress-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
