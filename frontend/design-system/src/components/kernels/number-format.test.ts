import { describe, expect, it } from "vitest";
import { fromDecimalString, money } from "../../finance/money";
import { formatBpsAsPercent, formatMoney, formatTickPrice } from "./number-format";

describe("formatMoney (en-US, exact digits from the currency exponent)", () => {
  it("USD shows two fraction digits and grouping: $1,234.50", () => {
    expect(formatMoney(fromDecimalString("1234.50", "USD"))).toBe("$1,234.50");
  });

  it("EUR uses the euro sign: €1,234.50", () => {
    expect(formatMoney(fromDecimalString("1234.50", "EUR"))).toBe("€1,234.50");
  });

  it("JPY has no fraction digits: ¥1,235", () => {
    expect(formatMoney(money(1235, "JPY"))).toBe("¥1,235");
  });

  it("a negative amount carries its sign: -$0.50", () => {
    expect(formatMoney(fromDecimalString("-0.50", "USD"))).toBe("-$0.50");
  });
});

describe("formatBpsAsPercent", () => {
  it("250 basis points is 2.5%", () => {
    expect(formatBpsAsPercent(250)).toBe("2.5%");
  });

  it("5000 basis points is 50%", () => {
    expect(formatBpsAsPercent(5000)).toBe("50%");
  });

  it("rejects a non-integer rate", () => {
    expect(() => formatBpsAsPercent(2.5)).toThrow();
  });
});

describe("formatTickPrice (aligned to the tick before display)", () => {
  it("a 5-cent tick shows 12342 as $123.40", () => {
    expect(formatTickPrice(12342n, 5n, "USD")).toBe("$123.40");
  });

  it("a 5-cent tick shows 12343 as $123.45", () => {
    expect(formatTickPrice(12343n, 5n, "USD")).toBe("$123.45");
  });
});
