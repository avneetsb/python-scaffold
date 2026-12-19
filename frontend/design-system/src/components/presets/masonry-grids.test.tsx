import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MasonryGrids, masonryColumns } from "./masonry-grids";

describe("MasonryGrids (research masonry-grids.md)", () => {
  it("places each tile in the shortest column, in source order", () => {
    expect(masonryColumns([100, 50, 30, 80], 2)).toEqual([[0], [1, 2, 3]]);
    expect(masonryColumns([5, 1, 1, 1], 2)).toEqual([[0], [1, 2, 3]]);
  });

  it("bounds the column count between 1 and 6", () => {
    expect(masonryColumns([1, 2], 0)).toHaveLength(1);
    expect(masonryColumns([1], 40)).toHaveLength(6);
  });

  it("states its column count and renders each tile at its height", () => {
    const { container } = render(<MasonryGrids heights={[120, 80, 200]} columns={2} />);
    expect(container.querySelector("[data-masonry-root]")?.getAttribute("data-columns")).toBe("2");
    const tiles = screen.getAllByRole("listitem");
    expect(tiles).toHaveLength(3);
    const third = container.querySelector('[data-tile="2"]') as HTMLElement;
    expect(third.style.height).toBe("200px");
  });

  it("says so when there are no tiles and announces loading and errors", () => {
    const { rerender } = render(<MasonryGrids heights={[]} />);
    expect(screen.getByText("No tiles yet.")).toBeTruthy();
    rerender(<MasonryGrids loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading tiles");
    rerender(<MasonryGrids error="Tiles unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Tiles unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MasonryGrids />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container masonry (min-width: 640px)");
    const root = container.querySelector("[data-masonry-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
