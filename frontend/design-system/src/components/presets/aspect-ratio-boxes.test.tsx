import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AspectRatioBoxes, safeRatio } from "./aspect-ratio-boxes";

// Research aspect-ratio-boxes.md: the box keeps its ratio for any content, an invalid ratio falls back to square and is
// marked invalid, and loading and errors are announced in place of the content.

describe("AspectRatioBoxes (research aspect-ratio-boxes.md)", () => {
  it("keeps the requested ratio and shows its content", () => {
    const { container } = render(
      <AspectRatioBoxes ratioWidth={4} ratioHeight={3}>
        Chart
      </AspectRatioBoxes>,
    );
    const box = container.querySelector("[data-ar-box]") as HTMLElement;
    expect(box.getAttribute("data-ratio")).toBe("4:3");
    expect(box.style.aspectRatio).toBe("4 / 3");
    expect(box.getAttribute("data-invalid")).toBe("false");
    expect(screen.getByText("Chart")).toBeTruthy();
  });

  it("falls back to square and marks the box invalid for a bad ratio", () => {
    const { container, rerender } = render(<AspectRatioBoxes ratioWidth={0} ratioHeight={9} />);
    const box = container.querySelector("[data-ar-box]") as HTMLElement;
    expect(box.getAttribute("data-ratio")).toBe("1:1");
    expect(box.style.aspectRatio).toBe("1 / 1");
    expect(box.getAttribute("data-invalid")).toBe("true");
    rerender(<AspectRatioBoxes ratioWidth={16} ratioHeight={9} />);
    expect(
      (container.querySelector("[data-ar-box]") as HTMLElement).getAttribute("data-ratio"),
    ).toBe("16:9");
  });

  it("states the empty state and keeps the box", () => {
    const { container } = render(<AspectRatioBoxes>{null}</AspectRatioBoxes>);
    expect(screen.getByText("No content to show.")).toBeTruthy();
    expect(container.querySelector("[data-ar-box]")).not.toBeNull();
  });

  it("announces loading and errors in place of the content", () => {
    const { rerender } = render(<AspectRatioBoxes loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading content…");
    rerender(<AspectRatioBoxes error="Video unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Video unavailable");
  });

  it("validates each part of the ratio", () => {
    expect(safeRatio(16, 9)).toEqual({ width: 16, height: 9 });
    expect(safeRatio(Number.NaN, 9)).toEqual({ width: 1, height: 1 });
    expect(safeRatio(4, -3)).toEqual({ width: 1, height: 1 });
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<AspectRatioBoxes />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container aspect-ratio-boxes (min-width: 640px)");
    const root = container.querySelector("[data-aspect-ratio-boxes-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
