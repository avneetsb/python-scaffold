import { describe, expect, it } from "vitest";
import { equityDrawdowns, SAMPLE_BACKTEST_RUN, validateRun, type BacktestRun } from "./backtest";

const valid: BacktestRun = {
  runId: "run-001",
  parameters: { fast: 10, slow: 30, costBps: 5 },
  equity: [
    { timeMs: 1000, equityMinor: 100_000n },
    { timeMs: 2000, equityMinor: 101_500n },
  ],
  trades: [{ openMs: 1000, closeMs: 2000, netPnlMinor: 1500n }],
  benchmark: [
    { timeMs: 1000, equityMinor: 100_000n },
    { timeMs: 2000, equityMinor: 100_200n },
  ],
  currency: "USD",
};

describe("validateRun", () => {
  it("a complete run has no problems", () => {
    expect(validateRun(valid)).toEqual([]);
  });

  it("an empty run id is reported", () => {
    expect(validateRun({ ...valid, runId: "  " })).toEqual(["runId is empty"]);
  });

  it("a lowercase or non-ISO currency is reported", () => {
    expect(validateRun({ ...valid, currency: "usd" })).toEqual([
      "currency is not an ISO code: usd",
    ]);
  });

  it("missing parameters are reported: the protocol is not recorded", () => {
    expect(validateRun({ ...valid, parameters: {} })).toEqual([
      "parameters are empty: the protocol is not recorded",
    ]);
  });

  it("an empty equity series is reported", () => {
    expect(validateRun({ ...valid, equity: [] })).toEqual(["equity series is empty"]);
  });

  it("equity times must be strictly ascending: a repeated time at index 1 is reported", () => {
    const bad = {
      ...valid,
      equity: [
        { timeMs: 1000, equityMinor: 1n },
        { timeMs: 1000, equityMinor: 2n },
      ],
    };
    expect(validateRun(bad)).toEqual(["equity times are not strictly ascending at index 1"]);
  });

  it("a trade that closes before it opens is reported with its index", () => {
    const bad = { ...valid, trades: [{ openMs: 2000, closeMs: 1000, netPnlMinor: 0n }] };
    expect(validateRun(bad)).toEqual(["trade 0 closes before it opens"]);
  });

  it("reports every problem, not just the first", () => {
    const bad = { ...valid, runId: "", currency: "x", parameters: {} };
    expect(validateRun(bad)).toHaveLength(3);
  });
});

describe("equityDrawdowns (exact fall from the running peak)", () => {
  it("measures each point from the peak so far, in minor units", () => {
    // Equity 100000, 101500, 100500, 104000, 99000: peaks 100000, 101500, 101500, 104000, 104000; falls 0, 0, 1000, 0, 5000.
    const points = equityDrawdowns([
      { timeMs: 1, equityMinor: 100_000n },
      { timeMs: 2, equityMinor: 101_500n },
      { timeMs: 3, equityMinor: 100_500n },
      { timeMs: 4, equityMinor: 104_000n },
      { timeMs: 5, equityMinor: 99_000n },
    ]);
    expect(points.map((p) => p.peakMinor)).toEqual([
      100_000n,
      101_500n,
      101_500n,
      104_000n,
      104_000n,
    ]);
    expect(points.map((p) => p.fallMinor)).toEqual([0n, 0n, 1_000n, 0n, 5_000n]);
  });

  it("an empty series has no drawdown points", () => {
    expect(equityDrawdowns([])).toEqual([]);
  });
});

describe("SAMPLE_BACKTEST_RUN", () => {
  it("is a valid run whose trades add up to its equity change", () => {
    expect(validateRun(SAMPLE_BACKTEST_RUN)).toEqual([]);
    const first = SAMPLE_BACKTEST_RUN.equity[0]!.equityMinor;
    const last = SAMPLE_BACKTEST_RUN.equity[SAMPLE_BACKTEST_RUN.equity.length - 1]!.equityMinor;
    const closed = SAMPLE_BACKTEST_RUN.trades.reduce((a, t) => a + t.netPnlMinor, 0n);
    expect(last - first).toBe(closed);
  });
});
