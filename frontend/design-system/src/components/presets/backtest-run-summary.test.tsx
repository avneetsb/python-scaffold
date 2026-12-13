import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_BACKTEST_RUN, type BacktestRun } from "../../finance/backtest";
import { BacktestRunSummary } from "./backtest-run-summary";

// Research fin-backtest-presentation.md: the run summary is one screen before any chart (period, start and end value,
// headline metrics, protocol). Fixture: SAMPLE_BACKTEST_RUN, equity $10,000.00 to $10,600.00 over six weekly points
// (2024-01-01 to 2024-02-05). Falls from the running peak: 0, 0, 15000, 0, 50000, 0; the peak before the deepest fall
// is 1040000. Five closed trades: three winners (20000, 35000, 70000), two losers (-15000, -50000); net +60000.
// Benchmark 1000000 to 1030000, so +30000.

describe("BacktestRunSummary (research fin-backtest-presentation.md)", () => {
  it("names its region and states the run, the period and the closed trade count", () => {
    render(<BacktestRunSummary run={SAMPLE_BACKTEST_RUN} />);
    expect(screen.getByRole("region", { name: "Backtest run summary" })).toBeTruthy();
    expect(
      screen.getByText("Run run-2024-q1-001, 2024-01-01 to 2024-02-05: 5 closed trades."),
    ).toBeTruthy();
  });

  it("states the exact start and end equity and the change with its percent", () => {
    render(<BacktestRunSummary run={SAMPLE_BACKTEST_RUN} />);
    expect(screen.getByText("$10,000.00")).toBeTruthy();
    expect(screen.getByText("$10,600.00")).toBeTruthy();
    expect(screen.getByText("+$600.00 (+6%)")).toBeTruthy();
  });

  it("gives the deepest fall from the running peak, with its peak and day", () => {
    render(<BacktestRunSummary run={SAMPLE_BACKTEST_RUN} />);
    // 50000 / 1040000 = 480.77 bps, rounds to 481 bps, shown as 4.81%.
    expect(screen.getByText("$500.00 (4.81%) below peak $10,400.00, on 2024-01-29.")).toBeTruthy();
  });

  it("gives the win rate of the closed trades and their net P&L", () => {
    render(<BacktestRunSummary run={SAMPLE_BACKTEST_RUN} />);
    expect(screen.getByText("60%")).toBeTruthy();
    expect(screen.getByText("+$600.00", { selector: "dd" })).toBeTruthy();
  });

  it("gives the benchmark change and the protocol the run recorded, keys sorted", () => {
    render(<BacktestRunSummary run={SAMPLE_BACKTEST_RUN} />);
    expect(screen.getByText("+$300.00 (+3%)")).toBeTruthy();
    const params = screen.getByRole("list", { name: "Run parameters" });
    expect(Array.from(params.querySelectorAll("li")).map((li) => li.textContent)).toEqual([
      "costBps = 5",
      "fast = 10",
      "slow = 30",
    ]);
  });

  it("says equity never fell below its peak when no point is under it", () => {
    const rising: BacktestRun = {
      ...SAMPLE_BACKTEST_RUN,
      equity: SAMPLE_BACKTEST_RUN.equity.slice(0, 2),
      trades: [],
      benchmark: [],
    };
    render(<BacktestRunSummary run={rising} />);
    expect(screen.getByText("None: equity never fell below its peak.")).toBeTruthy();
    expect(screen.getByText("No benchmark supplied.")).toBeTruthy();
    expect(screen.getByText("n/a", { selector: "dd" })).toBeTruthy();
  });

  it("shows the schema problems and no figures for an invalid run", () => {
    const invalid: BacktestRun = {
      ...SAMPLE_BACKTEST_RUN,
      trades: [{ openMs: 2000, closeMs: 1000, netPnlMinor: 0n }],
    };
    render(<BacktestRunSummary run={invalid} />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("trade 0 closes before it opens");
    expect(screen.queryByText("End equity")).toBeNull();
  });

  it("states that there is no run and shows no figures", () => {
    render(<BacktestRunSummary />);
    expect(screen.getByText("No backtest run to summarize.")).toBeTruthy();
    expect(screen.queryByText("Start equity")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<BacktestRunSummary loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading run summary…");
    rerender(<BacktestRunSummary error="Run unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Run unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<BacktestRunSummary run={SAMPLE_BACKTEST_RUN} />);
    const root = container.querySelector("[data-run-summary-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("backtest-run-summary");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container backtest-run-summary (min-width: 640px)",
    );
  });
});
