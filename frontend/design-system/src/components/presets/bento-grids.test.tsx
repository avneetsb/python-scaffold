import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { BentoGrids, tileSpan } from "./bento-grids";

describe("BentoGrids (research bento-grids.md)", () => {
  it("bounds a tile's span by the column count; a non-finite span is 1", () => {
    expect(tileSpan(5, 3)).toBe(3);
    expect(tileSpan(0, 3)).toBe(1);
    expect(tileSpan(Number.NaN, 3)).toBe(1);
    expect(tileSpan(2, 4)).toBe(2);
  });

  it("gives each tile its bounded span", () => {
    render(
      <BentoGrids
        columns={4}
        tiles={[
          { id: "wide", label: "Overview", span: 2 },
          { id: "huge", label: "Summary", span: 9 },
        ]}
      />,
    );
    expect(screen.getByText("Overview").getAttribute("data-span")).toBe("2");
    expect(screen.getByText("Summary").getAttribute("data-span")).toBe("4");
  });

  it("says so when there are no tiles and announces loading and errors", () => {
    const { rerender } = render(<BentoGrids tiles={[]} />);
    expect(screen.getByText("No tiles to show.")).toBeTruthy();
    rerender(<BentoGrids loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading tiles");
    rerender(<BentoGrids error="Tiles unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Tiles unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<BentoGrids />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container bento (min-width: 640px)");
    const root = container.querySelector("[data-bento-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
