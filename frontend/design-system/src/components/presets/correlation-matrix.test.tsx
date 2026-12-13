import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { cellText, correlationMatrix, CorrelationMatrix, pearson } from "./correlation-matrix";

// Research correlation-matrix.md: Pearson's linear coefficient over returns, in -1 to 1, written as text in each cell.
// Hand-worked fixture: x = [1, 2, 3, 4], y = [1, 3, 2, 4]. Means 2.5 and 2.5; deviations of x are -1.5, -0.5, 0.5, 1.5
// and of y are -1.5, 0.5, -0.5, 1.5; sum of products 4, sums of squares 5 and 5, so r = 4 / sqrt(25) = 0.80.

describe("pearson (research correlation-matrix.md)", () => {
  it("gives the hand-worked coefficient for a mixed pair", () => {
    expect(pearson([1, 2, 3, 4], [1, 3, 2, 4])).toBeCloseTo(0.8, 12);
  });

  it("gives +1 for a scaled copy and -1 for a reversed series", () => {
    expect(cellText(pearson([1, 2, 3], [2, 4, 6]))).toBe("1.00");
    expect(cellText(pearson([1, 2, 3], [3, 2, 1]))).toBe("-1.00");
  });

  it("is undefined for a flat series, a mismatched length, or fewer than two points", () => {
    expect(pearson([5, 5, 5, 5], [1, 2, 3, 4])).toBeNull();
    expect(pearson([1, 2, 3], [1, 2])).toBeNull();
    expect(pearson([1], [1])).toBeNull();
    expect(cellText(null)).toBe("n/a");
  });
});

describe("correlationMatrix (research correlation-matrix.md)", () => {
  it("is symmetric with a unit diagonal and exact two-place cells", () => {
    const a = [1, 2, 3, 4];
    const b = [1, 3, 2, 4];
    const c = [4, 3, 2, 1];
    const m = correlationMatrix([a, b, c]).map((row) => row.map(cellText));
    expect(m).toEqual([
      ["1.00", "0.80", "-1.00"],
      ["0.80", "1.00", "-0.80"],
      ["-1.00", "-0.80", "1.00"],
    ]);
  });
});

describe("CorrelationMatrix (research correlation-matrix.md)", () => {
  it("renders the labelled table with the signed values in each cell", () => {
    render(
      <CorrelationMatrix
        labels={["A", "B", "C"]}
        returns={[
          [1, 2, 3, 4],
          [1, 3, 2, 4],
          [4, 3, 2, 1],
        ]}
      />,
    );
    const table = screen.getByRole("table");
    const bodyRows = within(table).getAllByRole("row").slice(1);
    expect(
      bodyRows.map((r) => Array.from(r.querySelectorAll("td")).map((c) => c.textContent)),
    ).toEqual([
      ["1.00", "0.80", "-1.00"],
      ["0.80", "1.00", "-0.80"],
      ["-1.00", "-0.80", "1.00"],
    ]);
    expect(
      screen.getByText(
        "Pearson correlation of returns over 4 periods, from -1.00 to 1.00. Linear only.",
      ),
    ).toBeTruthy();
  });

  it("writes n/a for a flat instrument rather than a number", () => {
    render(
      <CorrelationMatrix
        labels={["Flat", "Moves"]}
        returns={[
          [0, 0, 0],
          [1, 2, 3],
        ]}
      />,
    );
    const cells = Array.from(screen.getByRole("table").querySelectorAll("tbody td")).map(
      (c) => c.textContent,
    );
    expect(cells).toEqual(["n/a", "n/a", "n/a", "1.00"]);
  });

  it("names its region and emits its md container rule and containerType", () => {
    const { container } = render(<CorrelationMatrix />);
    expect(screen.getByRole("region", { name: "Correlation matrix" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container correlation-matrix (min-width: 640px)",
    );
    const root = container.querySelector("[data-correlation-matrix-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("correlation-matrix");
  });
});
