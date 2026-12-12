import { describe, expect, it } from "vitest";
import { tableCaption, tableRows } from "./chart-table";

describe("tableRows", () => {
  it("pairs each label with its value in order", () => {
    expect(tableRows(["Mon", "Tue"], [3, 5])).toEqual([
      { label: "Mon", value: 3 },
      { label: "Tue", value: 5 },
    ]);
  });

  it("rejects labels and values of different lengths", () => {
    expect(() => tableRows(["Mon"], [3, 5])).toThrow();
  });
});

describe("tableCaption", () => {
  it("states the count and the range with the unit", () => {
    const rows = tableRows(["Mon", "Tue", "Wed"], [3, 9, 5]);
    expect(tableCaption(rows, "EUR")).toBe("3 data points, from 3 EUR to 9 EUR.");
  });

  it("an empty series says there is no data", () => {
    expect(tableCaption([])).toBe("No data points.");
  });
});
