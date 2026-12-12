/**
 * Time and session kernel: exchange-local weekday and minute from an instant,
 * using the IANA time zone database through `Intl` (no date library).
 *
 * Session windows are stored in exchange-local minutes from midnight. A UTC
 * instant is converted with `Intl.DateTimeFormat` so daylight-saving changes
 * are handled by the engine's tz database rather than by hand. Pure functions;
 * no runtime dependency.
 */

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export interface SessionWindow {
  weekday: Weekday;
  openMinute: number; // exchange-local minutes from midnight, 0..1439
  closeMinute: number; // exclusive, 1..1440
}

const WEEKDAY_INDEX: Readonly<Record<string, Weekday>> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/** Exchange-local weekday and minute-of-day for an instant in an IANA time zone. */
export function localWeekdayMinute(
  instant: Date,
  timeZone: string,
): { weekday: Weekday; minute: number } {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = fmt.formatToParts(instant);
  const weekdayName = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const weekday = WEEKDAY_INDEX[weekdayName];
  if (weekday === undefined) throw new Error(`Unexpected weekday from Intl: ${weekdayName}`);
  return { weekday, minute: hour * 60 + minute };
}

/** True when the instant falls inside any session window in the exchange's time zone. */
export function isOpenAt(
  instant: Date,
  timeZone: string,
  sessions: readonly SessionWindow[],
): boolean {
  const { weekday, minute } = localWeekdayMinute(instant, timeZone);
  return sessions.some(
    (w) => w.weekday === weekday && minute >= w.openMinute && minute < w.closeMinute,
  );
}

/** Format an instant as a date and time label in an IANA time zone, using Intl. */
export function formatInZone(instant: Date, timeZone: string, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(instant);
}
