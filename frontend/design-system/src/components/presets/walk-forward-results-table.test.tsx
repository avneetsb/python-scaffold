import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WalkForwardResultsTable, type WalkForwardFold } from "./walk-forward-results-table";

// Research fin-backtest-presentation.md (fold table fills in as folds finish; out-of-sample only) and fin-backtest.md
// (in-sample and out-of-sample reported separately). Fixture (USD minor units): fold 1 out-of-sample +12500, fold 2
// -8000, fold 3 still running. Finished total +4500; one of two finished folds positive.

const folds: WalkForwardFold[] = [
  {
    trainStart: "2024-01-01",
    trainEnd: "2024-06-30",
    testStart: "2024-07-01",
    testEnd: "2024-09-30",
    outOfSampleNetMinor: 12500,
  },
  {
    trainStart: "2024-04-01",
    trainEnd: "2024-09-30",
    testStart: "2024-10-01",
    testEnd: "2024-12-31",
    outOfSampleNetMinor: -8000,
  },
  {
    trainStart: "2024-07-01",
    trainEnd: "2024-12-31",
    testStart: "2025-01-01",
    testEnd: "2025-03-31",
    outOfSampleNetMinor: null,
  },
];

const rows = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("tbody tr")).map((tr) =>
    Array.from(tr.querySelectorAll("th, td")).map((cell) => cell.textContent),
  );

describe("WalkForwardResultsTable (research fin-backtest-presentation.md)", () => {
  it("names its region and states how many folds finished and their exact out-of-sample total", () => {
    render(<WalkForwardResultsTable folds={folds} />);
    expect(screen.getByRole("region", { name: "Walk-forward results" })).toBeTruthy();
    expect(
      screen.getByText(
        "2 of 3 folds finished. Out-of-sample net P&L across finished folds +$45.00. 1 of 2 finished folds positive.",
      ),
    ).toBeTruthy();
  });

  it("lists each fold with its training range, its test range and its out-of-sample result", () => {
    const { container } = render(<WalkForwardResultsTable folds={folds} />);
    expect(rows(container)).toEqual([
      ["1", "2024-01-01 to 2024-06-30", "2024-07-01 to 2024-09-30", "+$125.00", "Finished"],
      ["2", "2024-04-01 to 2024-09-30", "2024-10-01 to 2024-12-31", "-$80.00", "Finished"],
      ["3", "2024-07-01 to 2024-12-31", "2025-01-01 to 2025-03-31", "n/a", "Running"],
    ]);
  });

  it("marks a running fold and leaves it out of the totals", () => {
    const { container } = render(<WalkForwardResultsTable folds={folds} />);
    const running = container.querySelector('tbody tr[data-state="running"]');
    expect(running?.textContent).toContain("Running");
    expect(container.querySelectorAll('tbody tr[data-state="finished"]')).toHaveLength(2);
  });

  it("states that no fold has finished when every fold is running", () => {
    render(<WalkForwardResultsTable folds={[folds[2]!]} />);
    expect(screen.getByText("0 of 1 fold finished. No fold has finished yet.")).toBeTruthy();
  });

  it("shows no results when a test range starts inside its training range", () => {
    const overlapping: WalkForwardFold[] = [{ ...folds[1]!, testStart: "2024-09-01" }];
    const { container } = render(<WalkForwardResultsTable folds={overlapping} />);
    expect(screen.getByRole("alert").textContent).toContain(
      "fold 1 tests from 2024-09-01, inside its training range",
    );
    expect(container.querySelector("table")).toBeNull();
  });

  it("states that there are no folds to show", () => {
    render(<WalkForwardResultsTable />);
    expect(screen.getByText("No walk-forward folds to show.")).toBeTruthy();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<WalkForwardResultsTable loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading walk-forward folds…");
    rerender(<WalkForwardResultsTable error="Folds unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Folds unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<WalkForwardResultsTable folds={folds} />);
    const root = container.querySelector("[data-walk-forward-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("walk-forward-results-table");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container walk-forward-results-table (min-width: 640px)",
    );
  });
});
