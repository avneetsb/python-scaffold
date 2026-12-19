import { describe, expect, it, vi } from "vitest";
import { daysInMonth, firstDayOfWeek, leadingOffset, moveFocus, weekdayOf } from "./date-grid";

describe("calendar facts (verified against Node Intl and Date)", () => {
  it("February has 29 days in 2024 and 28 in 2026; December has 31", () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it("2026-12-14 is a Monday (1) and 2026-12-31 is a Thursday (4)", () => {
    expect(weekdayOf({ year: 2026, month: 12, day: 14 })).toBe(1);
    expect(weekdayOf({ year: 2026, month: 12, day: 31 })).toBe(4);
  });
});

describe("firstDayOfWeek (Intl.Locale getWeekInfo, ISO numbering mapped to 0 = Sunday)", () => {
  it("en-US starts on Sunday (0)", () => {
    expect(firstDayOfWeek("en-US")).toBe(0);
  });

  it("de-DE starts on Monday (1)", () => {
    expect(firstDayOfWeek("de-DE")).toBe(1);
  });

  it("an invalid locale tag falls back to Monday (1)", () => {
    expect(firstDayOfWeek("not_a_locale!!")).toBe(1);
  });

  it("uses the region table when the runtime has no week information (Node 22)", () => {
    const Native = Intl.Locale;
    // A Locale without week data, so the function must take the region fallback.
    class BareLocale {
      private readonly tag: string;
      constructor(tag: string) {
        this.tag = tag;
      }
      maximize() {
        return new Native(this.tag).maximize();
      }
    }
    vi.stubGlobal("Intl", { ...Intl, Locale: BareLocale });
    try {
      expect(firstDayOfWeek("en-US")).toBe(0);
      expect(firstDayOfWeek("de-DE")).toBe(1);
      expect(firstDayOfWeek("not_a_locale!!")).toBe(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("leadingOffset (empty cells before day 1)", () => {
  it("December 2026 starts on Tuesday: one empty cell when weeks start Monday", () => {
    expect(leadingOffset(2026, 12, 1)).toBe(1);
  });

  it("December 2026 starts on Tuesday: two empty cells when weeks start Sunday", () => {
    expect(leadingOffset(2026, 12, 0)).toBe(2);
  });
});

describe("moveFocus (APG keys)", () => {
  const mon14 = { year: 2026, month: 12, day: 14 };

  it("ArrowRight and ArrowLeft move one day", () => {
    expect(moveFocus(mon14, "ArrowRight", 1)).toEqual({ year: 2026, month: 12, day: 15 });
    expect(moveFocus(mon14, "ArrowLeft", 1)).toEqual({ year: 2026, month: 12, day: 13 });
  });

  it("ArrowDown and ArrowUp move one week", () => {
    expect(moveFocus(mon14, "ArrowDown", 1)).toEqual({ year: 2026, month: 12, day: 21 });
    expect(moveFocus(mon14, "ArrowUp", 1)).toEqual({ year: 2026, month: 12, day: 7 });
  });

  it("ArrowRight from 31 December crosses into January of the next year", () => {
    expect(moveFocus({ year: 2026, month: 12, day: 31 }, "ArrowRight", 1)).toEqual({
      year: 2027,
      month: 1,
      day: 1,
    });
  });

  it("PageDown from 31 January clamps to 28 February 2026", () => {
    expect(moveFocus({ year: 2026, month: 1, day: 31 }, "PageDown", 1)).toEqual({
      year: 2026,
      month: 2,
      day: 28,
    });
  });

  it("Shift+PageDown moves one year, keeping the day", () => {
    expect(moveFocus({ year: 2026, month: 1, day: 31 }, "PageDown", 1, true)).toEqual({
      year: 2027,
      month: 1,
      day: 31,
    });
  });

  it("Home goes to the first day of the week (Monday with weekStart 1)", () => {
    expect(moveFocus({ year: 2026, month: 12, day: 17 }, "Home", 1)).toEqual(mon14);
  });

  it("End goes to the last day of the week (Sunday with weekStart 1)", () => {
    expect(moveFocus(mon14, "End", 1)).toEqual({ year: 2026, month: 12, day: 20 });
  });
});
