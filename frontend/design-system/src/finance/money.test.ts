import { describe, expect, it } from "vitest";
import {
  add,
  compare,
  fromDecimalString,
  money,
  multiplyBps,
  subtract,
  sum,
  toDecimalString,
} from "./money";

describe("parsing and rendering (exact decimal)", () => {
  it("USD has two decimal places: 123.45 is 12345 minor units", () => {
    expect(fromDecimalString("123.45", "USD").minor).toBe(12345n);
    expect(toDecimalString(money(12345, "USD"))).toBe("123.45");
  });

  it("JPY has no minor unit: 1500 is 1500 minor units", () => {
    expect(fromDecimalString("1500", "JPY").minor).toBe(1500n);
    expect(toDecimalString(money(1500, "JPY"))).toBe("1500");
  });

  it("KWD has three decimal places: 1.234 is 1234 minor units", () => {
    expect(fromDecimalString("1.234", "KWD").minor).toBe(1234n);
    expect(toDecimalString(money(1234, "KWD"))).toBe("1.234");
  });

  it("pads short fractions: 2.5 USD is 250 minor units", () => {
    expect(fromDecimalString("2.5", "USD").minor).toBe(250n);
    expect(toDecimalString(money(250, "USD"))).toBe("2.50");
  });

  it("handles negative amounts exactly", () => {
    expect(fromDecimalString("-0.05", "USD").minor).toBe(-5n);
    expect(toDecimalString(money(-5, "USD"))).toBe("-0.05");
  });

  it("rejects more decimal places than the currency allows", () => {
    expect(() => fromDecimalString("1.001", "USD")).toThrow();
    expect(() => fromDecimalString("1.5", "JPY")).toThrow();
  });

  it("rejects unknown currencies and non-integer minor units", () => {
    expect(() => money(1, "XXX")).toThrow();
    expect(() => money(1.5, "USD")).toThrow();
  });
});

describe("exact sums (no float drift)", () => {
  it("0.10 + 0.20 is exactly 0.30 USD, where float gives 0.30000000000000004", () => {
    const total = add(fromDecimalString("0.10", "USD"), fromDecimalString("0.20", "USD"));
    expect(toDecimalString(total)).toBe("0.30");
  });

  it("sums a list of amounts exactly", () => {
    const parts = ["0.10", "0.20", "0.30", "9999999999999.99"].map((t) =>
      fromDecimalString(t, "USD"),
    );
    expect(toDecimalString(sum(parts, "USD"))).toBe("10000000000000.59");
  });

  it("an empty list sums to zero in the given currency", () => {
    expect(toDecimalString(sum([], "EUR"))).toBe("0.00");
  });

  it("subtract is exact and can go negative", () => {
    const d = subtract(fromDecimalString("1.00", "USD"), fromDecimalString("1.01", "USD"));
    expect(toDecimalString(d)).toBe("-0.01");
  });

  it("refuses to mix currencies", () => {
    expect(() => add(fromDecimalString("1.00", "USD"), fromDecimalString("1.00", "EUR"))).toThrow();
  });
});

describe("basis-point rounding (half away from zero)", () => {
  it("2.50% of 100.00 USD is 2.50 USD", () => {
    expect(toDecimalString(multiplyBps(fromDecimalString("100.00", "USD"), 250))).toBe("2.50");
  });

  it("rounds exactly half up: 0.01 USD at 50% is 0.005, which rounds to 0.01", () => {
    expect(toDecimalString(multiplyBps(money(1, "USD"), 5000))).toBe("0.01");
  });

  it("rounds below half down: 0.01 USD at 40% is 0.004, which rounds to 0.00", () => {
    expect(toDecimalString(multiplyBps(money(1, "USD"), 4000))).toBe("0.00");
  });

  it("rounds negative halves away from zero: -0.01 USD at 50% is -0.01", () => {
    expect(toDecimalString(multiplyBps(money(-1, "USD"), 5000))).toBe("-0.01");
  });

  it("rejects a non-integer basis-point rate", () => {
    expect(() => multiplyBps(money(100, "USD"), 2.5)).toThrow();
  });
});

describe("compare", () => {
  it("orders amounts in the same currency", () => {
    expect(compare(money(100, "USD"), money(200, "USD"))).toBe(-1);
    expect(compare(money(200, "USD"), money(200, "USD"))).toBe(0);
    expect(compare(money(300, "USD"), money(200, "USD"))).toBe(1);
  });
});
