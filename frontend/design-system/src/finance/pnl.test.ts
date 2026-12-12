import { describe, expect, it } from "vitest";
import { EMPTY_POSITION, buy, roundDiv, sell, unrealized } from "./pnl";

// Two lots: 10 @ 100 and 10 @ 120, no fees. Total basis 2200 over 20 units.
const twoLots = buy(buy(EMPTY_POSITION, 10n, 100n, 0n), 10n, 120n, 0n);

describe("roundDiv (halves away from zero)", () => {
  it("rounds 10/4 = 2.5 up to 3 and -10/4 to -3", () => {
    expect(roundDiv(10n, 4n)).toBe(3n);
    expect(roundDiv(-10n, 4n)).toBe(-3n);
  });

  it("rounds 33.33 down to 33", () => {
    expect(roundDiv(100n, 3n)).toBe(33n);
  });

  it("rejects a non-positive denominator", () => {
    expect(() => roundDiv(1n, 0n)).toThrow();
  });
});

describe("buy basis includes the fee", () => {
  it("10 @ 100 with a fee of 50 has basis 1050", () => {
    const p = buy(EMPTY_POSITION, 10n, 100n, 50n);
    expect(p.costMinor).toBe(1050n);
    expect(p.qty).toBe(10n);
  });
});

describe("FIFO vs average cost on the same trades (sell 15 @ 130, no fees)", () => {
  it("FIFO removes lot 1 (1000) and 5 of lot 2 (600): realized 350, remaining basis 600", () => {
    const r = sell(twoLots, 15n, 130n, 0n, "fifo");
    expect(r.removedCostMinor).toBe(1600n);
    expect(r.realizedMinor).toBe(350n);
    expect(r.position.qty).toBe(5n);
    expect(r.position.costMinor).toBe(600n);
  });

  it("average cost removes 15 x 110 = 1650: realized 300, remaining basis 550", () => {
    const r = sell(twoLots, 15n, 130n, 0n, "average");
    expect(r.removedCostMinor).toBe(1650n);
    expect(r.realizedMinor).toBe(300n);
    expect(r.position.qty).toBe(5n);
    expect(r.position.costMinor).toBe(550n);
  });
});

describe("sell fees reduce proceeds", () => {
  it("sell 10 @ 110 with fee 30 on basis 1050 realizes 20", () => {
    const p = buy(EMPTY_POSITION, 10n, 100n, 50n);
    const r = sell(p, 10n, 110n, 30n, "fifo");
    expect(r.realizedMinor).toBe(20n);
    expect(r.position.qty).toBe(0n);
    expect(r.position.costMinor).toBe(0n);
  });
});

describe("partial-lot rounding keeps totals exact", () => {
  it("FIFO on a 3-unit lot of basis 100 removes 1 unit at round(33.33) = 33", () => {
    const p = buy(EMPTY_POSITION, 3n, 33n, 1n); // basis 100
    const r = sell(p, 1n, 40n, 0n, "fifo");
    expect(r.removedCostMinor).toBe(33n);
    expect(r.position.costMinor).toBe(67n);
    expect(r.position.qty).toBe(2n);
  });

  it("average cost on basis 10 over 4 units removes 1 unit at round(2.5) = 3", () => {
    const p = buy(EMPTY_POSITION, 4n, 2n, 2n); // basis 10
    const r = sell(p, 1n, 4n, 0n, "average");
    expect(r.removedCostMinor).toBe(3n);
    expect(r.realizedMinor).toBe(1n);
  });
});

describe("guards", () => {
  it("rejects selling more than is open (no shorts)", () => {
    expect(() => sell(twoLots, 21n, 130n, 0n, "fifo")).toThrow();
  });

  it("rejects a zero-quantity sell or buy", () => {
    expect(() => sell(twoLots, 0n, 130n, 0n, "fifo")).toThrow();
    expect(() => buy(EMPTY_POSITION, 0n, 100n, 0n)).toThrow();
  });
});

describe("unrealized", () => {
  it("FIFO remainder of 5 units at mark 140 with basis 600 is 100 unrealized", () => {
    const remainder = sell(twoLots, 15n, 130n, 0n, "fifo").position;
    expect(unrealized(remainder, 140n)).toBe(100n);
  });

  it("average remainder of 5 units at mark 140 with basis 550 is 150 unrealized", () => {
    const remainder = sell(twoLots, 15n, 130n, 0n, "average").position;
    expect(unrealized(remainder, 140n)).toBe(150n);
  });
});
