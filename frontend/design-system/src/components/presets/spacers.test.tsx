import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Spacers, spacerPx } from "./spacers";

// Research spacers.md: a spacer is decorative and hidden from assistive technology; its size is bounded, and a
// non-finite size is an explicit zero rather than a broken value.

describe("Spacers (research spacers.md)", () => {
  it("draws a hidden spacer whose size is the bounded value", () => {
    const { container } = render(<Spacers size={24} />);
    const spacer = container.querySelector("[data-spacer]") as HTMLElement;
    expect(spacer.getAttribute("aria-hidden")).toBe("true");
    expect(spacer.getAttribute("data-size")).toBe("24");
    expect(container.querySelector("[data-spacers-root]")?.getAttribute("style")).toContain(
      "--spacer-px: 24px",
    );
  });

  it("changes its size when its size changes", () => {
    const { container, rerender } = render(<Spacers size={8} />);
    expect(container.querySelector("[data-spacer]")?.getAttribute("data-size")).toBe("8");
    rerender(<Spacers size={40} />);
    expect(container.querySelector("[data-spacer]")?.getAttribute("data-size")).toBe("40");
  });

  it("states an explicit zero for a non-finite or empty size", () => {
    const { container } = render(<Spacers size={Number.NaN} />);
    expect(container.querySelector("[data-spacer]")?.getAttribute("data-size")).toBe("0");
    expect(spacerPx(Number.POSITIVE_INFINITY)).toBe(0);
    expect(spacerPx(-5)).toBe(0);
  });

  it("bounds an oversized value to 256 pixels", () => {
    expect(spacerPx(1000)).toBe(256);
  });

  it("adapts to its container: half size below md and full size from md", () => {
    const { container } = render(<Spacers size={16} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("calc(var(--spacer-px) / 2)");
    expect(style).toContain("@container spacers (min-width: 640px)");
    const root = container.querySelector("[data-spacers-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
