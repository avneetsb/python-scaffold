import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ShimmerPlaceholders, shimmerBlocks } from "./shimmer-placeholders";

describe("ShimmerPlaceholders (research shimmer-placeholders.md)", () => {
  it("bounds the block count to 1 to 8", () => {
    expect(shimmerBlocks(0)).toBe(1);
    expect(shimmerBlocks(20)).toBe(8);
    expect(shimmerBlocks(2.5)).toBe(3);
    expect(shimmerBlocks(Number.NaN)).toBe(1);
  });

  it("renders the bounded number of blocks and announces busy under a named status", () => {
    const { container } = render(<ShimmerPlaceholders blocks={4} label="Loading card" />);
    expect(container.querySelectorAll(".ds-skeleton")).toHaveLength(4);
    const status = screen.getByRole("status", { name: "Loading card" });
    expect(status.getAttribute("aria-busy")).toBe("true");
  });

  it("shows one block when asked for none, so the status is never blank", () => {
    const { container } = render(<ShimmerPlaceholders blocks={0} />);
    expect(container.querySelectorAll("[data-shimmer-block]")).toHaveLength(1);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ShimmerPlaceholders />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container shimmer (min-width: 640px)");
    const root = container.querySelector("[data-shimmer-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
