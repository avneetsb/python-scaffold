import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonScreens, skeletonLines } from "./skeleton-screens";

describe("SkeletonScreens (research skeleton-screens.md)", () => {
  it("bounds the line count to 1 to 12", () => {
    expect(skeletonLines(0)).toBe(1);
    expect(skeletonLines(40)).toBe(12);
    expect(skeletonLines(3.4)).toBe(3);
    expect(skeletonLines(Number.NaN)).toBe(1);
  });

  it("is a busy status named Loading content with one placeholder line per bounded count", () => {
    const { container } = render(<SkeletonScreens lines={5} />);
    const status = screen.getByRole("status", { name: "Loading content" });
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector("[data-lines]")?.getAttribute("data-lines")).toBe("5");
    expect(container.querySelectorAll(".ds-h-3")).toHaveLength(5);
  });

  it("shows a single line when asked for none, so the status is never blank", () => {
    const { container } = render(<SkeletonScreens lines={0} />);
    expect(container.querySelectorAll("[data-skeleton-line]")).toHaveLength(1);
  });

  it("shortens the last line", () => {
    const { container } = render(<SkeletonScreens lines={3} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("[data-skeleton-line]:last-child { width: 60%; }");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<SkeletonScreens />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container skeleton (min-width: 640px)");
    const root = container.querySelector("[data-skeleton-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
