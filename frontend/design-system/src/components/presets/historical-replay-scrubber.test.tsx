import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_BACKTEST_RUN, type BacktestRun } from "../../finance/backtest";
import { HistoricalReplayScrubber, replayStateAt } from "./historical-replay-scrubber";

// Research fin-backtest.md: a replay sees only what was known at each decision time, so a trade is realized only after
// it has closed. Research fin-backtest-presentation.md: the replay is a stepped view of a finished run. Fixture:
// SAMPLE_BACKTEST_RUN (minor units, USD). Trades: +20000 closes at point 1, -15000 at point 2, +35000 at point 3,
// -50000 at point 4, +70000 at point 5. Equity 1000000, 1020000, 1005000, 1040000, 990000, 1060000.

const valueText = (container: HTMLElement) =>
  container.querySelector('[role="slider"]')?.getAttribute("aria-valuetext");

describe("replayStateAt (point in time)", () => {
  it("counts a trade as realized only once it has closed, and as open before", () => {
    // Point 1 (2024-01-08): trade 0 has closed (+20000); trade 1 is open and its -15000 is not yet realized.
    const state = replayStateAt(SAMPLE_BACKTEST_RUN, 1);
    expect(state?.closedCount).toBe(1);
    expect(state?.realizedMinor).toBe(20000n);
    expect(state?.openCount).toBe(1);
  });

  it("returns null outside the equity series", () => {
    expect(replayStateAt(SAMPLE_BACKTEST_RUN, 6)).toBeNull();
  });
});

describe("HistoricalReplayScrubber (research fin-backtest.md)", () => {
  it("names its region and starts on the first point with a slider value", () => {
    const { container } = render(<HistoricalReplayScrubber run={SAMPLE_BACKTEST_RUN} />);
    expect(screen.getByRole("region", { name: "Historical replay" })).toBeTruthy();
    const slider = screen.getByRole("slider");
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
    expect(slider.getAttribute("aria-valuemax")).toBe("5");
    expect(valueText(container)).toBe(
      "2024-01-01: equity $10,000.00, at its peak, benchmark $10,000.00, 0 closed trades with realized $0.00, 1 open.",
    );
  });

  it("moves forward and back with the arrow keys and shows the exact figures at each point", () => {
    const { container } = render(<HistoricalReplayScrubber run={SAMPLE_BACKTEST_RUN} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider.getAttribute("aria-valuenow")).toBe("2");
    expect(valueText(container)).toBe(
      "2024-01-15: equity $10,050.00, $150.00 below its peak, benchmark $10,000.00, 2 closed trades with realized +$50.00, 1 open.",
    );
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider.getAttribute("aria-valuenow")).toBe("1");
  });

  it("jumps to the first and last point with Home and End and clamps at the ends", () => {
    const onIndexChange = vi.fn();
    const { container } = render(
      <HistoricalReplayScrubber
        run={SAMPLE_BACKTEST_RUN}
        defaultIndex={2}
        onIndexChange={onIndexChange}
      />,
    );
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider.getAttribute("aria-valuenow")).toBe("5");
    expect(valueText(container)).toBe(
      "2024-02-05: equity $10,600.00, at its peak, benchmark $10,300.00, 5 closed trades with realized +$600.00, 0 open.",
    );
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider.getAttribute("aria-valuenow")).toBe("5");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
  });

  it("shows n/a for the benchmark when the run has none", () => {
    const { container } = render(
      <HistoricalReplayScrubber run={{ ...SAMPLE_BACKTEST_RUN, benchmark: [] }} />,
    );
    expect(valueText(container)).not.toContain("benchmark");
    expect(
      Array.from(container.querySelectorAll("dt")).find((dt) => dt.textContent === "Benchmark")
        ?.nextElementSibling?.textContent,
    ).toBe("n/a");
  });

  it("shows the schema problems of an invalid run and no slider", () => {
    const invalid: BacktestRun = { ...SAMPLE_BACKTEST_RUN, currency: "usd" };
    render(<HistoricalReplayScrubber run={invalid} />);
    expect(screen.getByRole("alert").textContent).toContain("currency is not an ISO code: usd");
    expect(screen.queryByRole("slider")).toBeNull();
  });

  it("states that there is no run to replay", () => {
    render(<HistoricalReplayScrubber />);
    expect(screen.getByText("No backtest run to replay.")).toBeTruthy();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<HistoricalReplayScrubber loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading replay…");
    rerender(<HistoricalReplayScrubber error="Run unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Run unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<HistoricalReplayScrubber run={SAMPLE_BACKTEST_RUN} />);
    const root = container.querySelector("[data-replay-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("historical-replay-scrubber");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container historical-replay-scrubber (min-width: 640px)",
    );
  });
});
