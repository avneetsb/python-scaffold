import { describe, expect, it } from "vitest";
import { isOpenAt, localWeekdayMinute, type SessionWindow } from "./time";

const NY = "America/New_York";
// Mon 09:30 to 16:00 exchange-local, the same window every weekday in this fixture.
const monday: SessionWindow[] = [{ weekday: 1, openMinute: 570, closeMinute: 960 }];

describe("localWeekdayMinute", () => {
  it("converts a winter UTC instant to New York local time (EST, UTC-5)", () => {
    // 2026-12-14T14:30Z is Monday 09:30 in New York.
    expect(localWeekdayMinute(new Date("2026-12-14T14:30:00Z"), NY)).toEqual({
      weekday: 1,
      minute: 570,
    });
  });

  it("converts a summer UTC instant to New York local time (EDT, UTC-4)", () => {
    // 2026-07-13T13:30Z is Monday 09:30 in New York.
    expect(localWeekdayMinute(new Date("2026-07-13T13:30:00Z"), NY)).toEqual({
      weekday: 1,
      minute: 570,
    });
  });
});

describe("isOpenAt", () => {
  it("is open at the opening minute in winter", () => {
    expect(isOpenAt(new Date("2026-12-14T14:30:00Z"), NY, monday)).toBe(true);
  });

  it("is closed one minute before the open in winter", () => {
    expect(isOpenAt(new Date("2026-12-14T14:29:00Z"), NY, monday)).toBe(false);
  });

  it("is open at the opening minute in summer, one hour earlier in UTC", () => {
    expect(isOpenAt(new Date("2026-07-13T13:30:00Z"), NY, monday)).toBe(true);
    expect(isOpenAt(new Date("2026-07-13T13:29:00Z"), NY, monday)).toBe(false);
  });

  it("is closed on a day with no session (Tuesday, same local clock)", () => {
    // 2026-12-15T14:30Z is Tuesday 09:30 in New York; the fixture only covers Monday.
    expect(isOpenAt(new Date("2026-12-15T14:30:00Z"), NY, monday)).toBe(false);
  });

  it("the closing minute is outside: 16:00 New York is 21:00Z in winter", () => {
    expect(isOpenAt(new Date("2026-12-14T21:00:00Z"), NY, monday)).toBe(false);
    expect(isOpenAt(new Date("2026-12-14T20:59:00Z"), NY, monday)).toBe(true);
  });
});
