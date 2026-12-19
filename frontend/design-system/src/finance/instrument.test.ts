import { describe, expect, it } from "vitest";
import {
  defineInstrument,
  isInSession,
  isValidQuantity,
  roundToTick,
  type Instrument,
} from "./instrument";

const equity: Instrument = {
  symbol: "ACME",
  currency: "USD",
  tickSizeMinor: 1n, // one cent
  lotSize: 1n,
  sessions: [
    { weekday: 1, openMinute: 570, closeMinute: 960 }, // Mon 09:30 to 16:00
    { weekday: 2, openMinute: 570, closeMinute: 960 }, // Tue 09:30 to 16:00
  ],
};

describe("defineInstrument", () => {
  it("accepts a valid instrument and returns it", () => {
    expect(defineInstrument(equity)).toBe(equity);
  });

  it("rejects an empty symbol", () => {
    expect(() => defineInstrument({ ...equity, symbol: "  " })).toThrow();
  });

  it("rejects a non-positive tick size and lot size", () => {
    expect(() => defineInstrument({ ...equity, tickSizeMinor: 0n })).toThrow();
    expect(() => defineInstrument({ ...equity, lotSize: -1n })).toThrow();
  });

  it("rejects a session whose close is not after its open, or past midnight", () => {
    expect(() =>
      defineInstrument({
        ...equity,
        sessions: [{ weekday: 1, openMinute: 600, closeMinute: 600 }],
      }),
    ).toThrow();
    expect(() =>
      defineInstrument({
        ...equity,
        sessions: [{ weekday: 1, openMinute: 600, closeMinute: 1441 }],
      }),
    ).toThrow();
  });
});

describe("roundToTick (exact, half away from zero)", () => {
  it("a 1-cent tick leaves whole-cent prices unchanged", () => {
    expect(roundToTick(12345n, 1n)).toBe(12345n);
  });

  it("a 5-cent tick rounds 12342 down to 12340 and 12343 up to 12345", () => {
    expect(roundToTick(12342n, 5n)).toBe(12340n);
    expect(roundToTick(12343n, 5n)).toBe(12345n);
  });

  it("an exact half rounds up: 15 on a 10-unit tick is 20, and 25 is 30", () => {
    expect(roundToTick(15n, 10n)).toBe(20n);
    expect(roundToTick(25n, 10n)).toBe(30n);
  });

  it("an exact multiple is unchanged: 12350 on a 5-cent tick is 12350", () => {
    expect(roundToTick(12350n, 5n)).toBe(12350n);
  });

  it("rounds negative halves away from zero: -15 on a 10-unit tick is -20", () => {
    expect(roundToTick(-15n, 10n)).toBe(-20n);
    expect(roundToTick(-14n, 10n)).toBe(-10n);
  });

  it("rejects a non-positive tick", () => {
    expect(() => roundToTick(100n, 0n)).toThrow();
  });
});

describe("isValidQuantity", () => {
  it("accepts whole multiples of the lot size", () => {
    expect(isValidQuantity(300n, 100n)).toBe(true);
    expect(isValidQuantity(100n, 100n)).toBe(true);
  });

  it("rejects quantities that are not whole lots, zero, and negatives", () => {
    expect(isValidQuantity(150n, 100n)).toBe(false);
    expect(isValidQuantity(0n, 100n)).toBe(false);
    expect(isValidQuantity(-100n, 100n)).toBe(false);
  });
});

describe("isInSession", () => {
  it("is true inside an open window (Monday 10:00 = minute 600)", () => {
    expect(isInSession(equity, 1, 600)).toBe(true);
  });

  it("opening minute is inside and closing minute is outside", () => {
    expect(isInSession(equity, 1, 570)).toBe(true);
    expect(isInSession(equity, 1, 960)).toBe(false);
  });

  it("is false on a day with no session (Wednesday)", () => {
    expect(isInSession(equity, 3, 600)).toBe(false);
  });

  it("is false before the open (Monday 09:00 = minute 540)", () => {
    expect(isInSession(equity, 1, 540)).toBe(false);
  });
});
