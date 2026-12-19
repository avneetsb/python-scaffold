import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ImageGrids, gridColumns, placeholderSrc } from "./image-grids";

describe("ImageGrids (research image-grids.md)", () => {
  it("bounds the column count between 1 and 6 and falls back to 3 for a bad value", () => {
    expect(gridColumns(0)).toBe(1);
    expect(gridColumns(9)).toBe(6);
    expect(gridColumns(2.4)).toBe(2);
    expect(gridColumns(Number.NaN)).toBe(3);
  });

  it("gives every picture its alt text; an empty alt marks a decorative picture", () => {
    render(
      <ImageGrids
        images={[
          { src: placeholderSrc("steelblue"), alt: "Harbour at dusk" },
          { src: placeholderSrc("seagreen"), alt: "" },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "Harbour at dusk" })).toBeTruthy();
    expect(screen.getAllByRole("img")).toHaveLength(1);
  });

  it("says so when there are no pictures and announces loading and errors", () => {
    const { rerender } = render(<ImageGrids images={[]} />);
    expect(screen.getByText("No pictures yet.")).toBeTruthy();
    rerender(<ImageGrids loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading pictures");
    rerender(<ImageGrids error="Pictures unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Pictures unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ImageGrids />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container igrid (min-width: 640px)");
    const root = container.querySelector("[data-igrid-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
