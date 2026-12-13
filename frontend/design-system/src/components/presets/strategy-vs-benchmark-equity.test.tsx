import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_BACKTEST_RUN, type BacktestRun } from "../../finance/backtest";
import { StrategyVsBenchmarkEquity } from "./strategy-vs-benchmark-equity";

// Research fin-backtest-presentation.md: strategy and benchmark share one axis and are labelled, and the comparison
// table sits below the chart. Fixture: SAMPLE_BACKTEST_RUN, strategy 1000000, 1020000, 1005000, 1040000, 990000,
// 1060000 against benchmark 1000000, 1010000, 1000000, 1020000, 1000000, 1030000 (minor units, USD, weekly).

const rows = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("tbody tr")).map((tr) =>
    Array.from(tr.querySelectorAll("th, td")).map((cell) => cell.textContent),
  );

describe("StrategyVsBenchmarkEquity (research fin-backtest-presentation.md)", () => {
  it("names its region and states the end values and their exact difference", () => {
    render(<StrategyVsBenchmarkEquity run={SAMPLE_BACKTEST_RUN} />);
    expect(screen.getByRole("region", { name: "Strategy vs benchmark equity" })).toBeTruthy();
    expect(
      screen.getByText(
        "Strategy $10,600.00, benchmark $10,300.00 on 2024-02-05. Strategy minus benchmark +$300.00.",
      ),
    ).toBeTruthy();
  });

  it("labels the lines so they are told apart without color", () => {
    render(<StrategyVsBenchmarkEquity run={SAMPLE_BACKTEST_RUN} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Strategy and benchmark equity over 6 points. Strategy solid, benchmark dashed.",
    );
    expect(screen.getByText("Solid line: strategy. Dashed line: benchmark.")).toBeTruthy();
    const dashed = screen.getByRole("img").querySelectorAll("polyline")[0];
    expect(dashed?.getAttribute("stroke-dasharray")).toBe("6 4");
  });

  it("lists the strategy, the benchmark and their exact difference for each day", () => {
    const { container } = render(<StrategyVsBenchmarkEquity run={SAMPLE_BACKTEST_RUN} />);
    expect(rows(container)).toEqual([
      ["2024-01-01", "$10,000.00", "$10,000.00", "$0.00"],
      ["2024-01-08", "$10,200.00", "$10,100.00", "+$100.00"],
      ["2024-01-15", "$10,050.00", "$10,000.00", "+$50.00"],
      ["2024-01-22", "$10,400.00", "$10,200.00", "+$200.00"],
      ["2024-01-29", "$9,900.00", "$10,000.00", "-$100.00"],
      ["2024-02-05", "$10,600.00", "$10,300.00", "+$300.00"],
    ]);
  });

  it("draws the strategy alone when no benchmark is supplied", () => {
    const { container } = render(
      <StrategyVsBenchmarkEquity run={{ ...SAMPLE_BACKTEST_RUN, benchmark: [] }} />,
    );
    expect(
      screen.getByText("Strategy $10,600.00 on 2024-02-05. No benchmark supplied."),
    ).toBeTruthy();
    expect(container.querySelectorAll("polyline")).toHaveLength(1);
    expect(rows(container)[1]).toEqual(["2024-01-08", "$10,200.00", "n/a", "n/a"]);
  });

  it("draws no comparison when the benchmark is on another time base", () => {
    const shifted: BacktestRun = {
      ...SAMPLE_BACKTEST_RUN,
      benchmark: SAMPLE_BACKTEST_RUN.benchmark.map((p) => ({ ...p, timeMs: p.timeMs + 1 })),
    };
    const { container } = render(<StrategyVsBenchmarkEquity run={shifted} />);
    expect(screen.getByRole("alert").textContent).toContain("not on the strategy");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("shows the schema problems of an invalid run and no comparison", () => {
    const invalid: BacktestRun = { ...SAMPLE_BACKTEST_RUN, equity: [] };
    const { container } = render(<StrategyVsBenchmarkEquity run={invalid} />);
    expect(screen.getByRole("alert").textContent).toContain("equity series is empty");
    expect(container.querySelector("table")).toBeNull();
  });

  it("states that there is no run to compare", () => {
    render(<StrategyVsBenchmarkEquity />);
    expect(screen.getByText("No backtest run to compare.")).toBeTruthy();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<StrategyVsBenchmarkEquity loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading equity comparison…");
    rerender(<StrategyVsBenchmarkEquity error="Equity unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Equity unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<StrategyVsBenchmarkEquity run={SAMPLE_BACKTEST_RUN} />);
    const root = container.querySelector("[data-benchmark-equity-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("strategy-vs-benchmark-equity");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container strategy-vs-benchmark-equity (min-width: 640px)",
    );
  });
});
