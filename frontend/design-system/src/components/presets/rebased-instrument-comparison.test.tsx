import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  describeRebase,
  endValue,
  RebasedInstrumentComparison,
  rebase,
} from "./rebased-instrument-comparison";

// Research fin-compare.md: all instruments share one date grid, and each is rebased to 100 at a chosen base bar.
// Hand-worked fixture: closes 50, 60, 40 with base 50 give 100, 120, 80; a series with no base value has no rebased
// line; a gap stays a gap and the end value is the last defined value.

describe("rebase (research fin-compare.md)", () => {
  it("sets the base bar to 100 and scales every other bar by the same base", () => {
    expect(rebase([50, 60, 40], 0)).toEqual([100, 120, 80]);
    expect(rebase([10, null, 20], 0)).toEqual([100, null, 200]);
  });

  it("gives no line when the base is missing or zero", () => {
    expect(rebase([null, 10, 20], 0)).toEqual([null, null, null]);
    expect(rebase([0, 10, 20], 0)).toEqual([null, null, null]);
  });
});

describe("endValue and describeRebase (research fin-compare.md)", () => {
  it("returns the last defined rebased value", () => {
    expect(endValue([100, 120, null])).toBe(120);
    expect(endValue([null, null])).toBeNull();
  });

  it("describes each series' ending value to two places", () => {
    expect(
      describeRebase(["Jan", "Feb", "Mar"], 0, [
        { name: "A", closes: [50, 60, 40] },
        { name: "B", closes: [100, 100, 120] },
      ]),
    ).toBe("Rebased to 100 at Jan over 3 bars: A ends at 80.00; B ends at 120.00.");
  });
});

describe("RebasedInstrumentComparison (research fin-compare.md)", () => {
  it("names each series with its exact ending value in the legend", () => {
    render(<RebasedInstrumentComparison />);
    const legend = Array.from(
      document.querySelectorAll(".rebased-instrument-comparison__legend li"),
    ).map((li) => li.textContent);
    expect(legend).toEqual(["Fund A: 112.00", "Index: 107.50", "Fund B: 98.00"]);
  });

  it("describes the comparison in one sentence with the base label", () => {
    render(<RebasedInstrumentComparison />);
    expect(
      screen.getByRole("img", {
        name: "Rebased to 100 at Jan over 5 bars: Fund A ends at 112.00; Index ends at 107.50; Fund B ends at 98.00.",
      }),
    ).toBeTruthy();
  });

  it("draws one path per series, each marked by its name", () => {
    const { container } = render(
      <RebasedInstrumentComparison
        labels={["Jan", "Feb"]}
        series={[{ name: "A", closes: [50, 60] }]}
      />,
    );
    const paths = container.querySelectorAll("path[data-series]");
    expect(paths.length).toBe(1);
    expect(paths[0]?.getAttribute("data-series")).toBe("A");
  });

  it("says when no series has a value on the base bar", () => {
    const { container } = render(
      <RebasedInstrumentComparison
        labels={["Jan", "Feb"]}
        series={[{ name: "A", closes: [null, 60] }]}
      />,
    );
    expect(container.textContent).toContain("No instrument has a value on the base bar.");
  });

  it("names its region and emits its md container rule and containerType", () => {
    const { container } = render(<RebasedInstrumentComparison />);
    expect(screen.getByRole("region", { name: "Rebased instrument comparison" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container rebased-instrument-comparison (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("rebased-instrument-comparison");
  });
});
