import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BentoGrids, tileSpan } from "./bento-grids";
import { directionOf, FinancialTickers } from "./financial-tickers";

/** State matrix: an empty grid or ticker says so; spans stay inside the grid; a change is labelled by direction. */
describe("bento grid and ticker states", () => {
  it("keeps a tile span inside the grid", () => {
    expect(tileSpan(9, 3)).toBe(3);
    expect(tileSpan(0, 3)).toBe(1);
    expect(tileSpan(Number.NaN, 3)).toBe(1);
  });

  it("says so when a grid has no tiles", () => {
    render(<BentoGrids tiles={[]} />);
    expect(screen.getByText("No tiles to show.")).toBeTruthy();
  });

  it("says so when there are no quotes", () => {
    render(<FinancialTickers items={[]} label="Market ticker" />);
    expect(screen.getByText("No quotes available.")).toBeTruthy();
  });

  it("labels a change by its direction", () => {
    expect(directionOf("+")).toBe("up");
    expect(directionOf("-")).toBe("down");
    expect(directionOf("")).toBe("flat");
  });
});
