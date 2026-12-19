/**
 * Date grid kernel: APG date-picker keyboard map, locale-aware week start and
 * month-grid layout (research date-grid.md).
 *
 * Pure date arithmetic on calendar dates (year, month 1..12, day), so it is
 * testable without a DOM and free of time-zone drift. The week start comes from
 * `Intl.Locale` week info when the engine provides it, otherwise Monday (ISO);
 * a hard-coded Sunday is not used. No runtime dependency.
 */

export interface CalendarDate {
  readonly year: number;
  readonly month: number; // 1..12
  readonly day: number; // 1..31
}

/** Days in a month, leap years included. Pure. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Weekday of a calendar date: 0 = Sunday .. 6 = Saturday. Pure. */
export function weekdayOf(d: CalendarDate): number {
  return new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay();
}

/**
 * First day of the week for a locale: 0 = Sunday .. 6 = Saturday. Uses
 * Intl.Locale week info when present; falls back to Monday (1). Pure given the engine.
 */
// Regions whose calendars start the week on Sunday (CLDR week data). Used only when the
// runtime exposes no Intl week information (for example Node 22); the ICU path is preferred.
const SUNDAY_FIRST_REGIONS = new Set([
  "AE",
  "BR",
  "CA",
  "HK",
  "IL",
  "IN",
  "JP",
  "KR",
  "MX",
  "PH",
  "SA",
  "TW",
  "US",
]);

export function firstDayOfWeek(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      weekInfo?: { firstDay: number };
      getWeekInfo?: () => { firstDay: number };
    };
    const info =
      loc.weekInfo ?? (typeof loc.getWeekInfo === "function" ? loc.getWeekInfo() : undefined);
    // Week info uses ISO numbering: 1 = Monday .. 7 = Sunday.
    if (info && typeof info.firstDay === "number") return info.firstDay % 7;
    return SUNDAY_FIRST_REGIONS.has(loc.maximize().region ?? "") ? 0 : 1;
  } catch {
    // Unknown locale tag: fall through to the ISO default.
    return 1;
  }
}

/** Empty leading cells before day 1 so day 1 lands under its weekday. Pure. */
export function leadingOffset(year: number, month: number, weekStart: number): number {
  const wd = weekdayOf({ year, month, day: 1 });
  return (wd - weekStart + 7) % 7;
}

/** Keys the APG date grid responds to. */
export type GridKey =
  "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown" | "PageUp" | "PageDown" | "Home" | "End";

function addDays(d: CalendarDate, n: number): CalendarDate {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + n));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}

function addMonths(d: CalendarDate, n: number): CalendarDate {
  const total = d.year * 12 + (d.month - 1) + n;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  const day = Math.min(d.day, daysInMonth(year, month));
  return { year, month, day };
}

/**
 * Focused date after a grid key (APG): arrows move by day (left/right) and by
 * week (up/down); PageUp/PageDown by month; Shift+PageUp/Down by year is
 * handled by passing `shift`; Home and End go to the start and end of the
 * week. Pure.
 */
export function moveFocus(
  d: CalendarDate,
  key: GridKey,
  weekStart: number,
  shift = false,
): CalendarDate {
  switch (key) {
    case "ArrowLeft":
      return addDays(d, -1);
    case "ArrowRight":
      return addDays(d, 1);
    case "ArrowUp":
      return addDays(d, -7);
    case "ArrowDown":
      return addDays(d, 7);
    case "PageUp":
      return shift ? addMonths(d, -12) : addMonths(d, -1);
    case "PageDown":
      return shift ? addMonths(d, 12) : addMonths(d, 1);
    case "Home": {
      const back = (weekdayOf(d) - weekStart + 7) % 7;
      return addDays(d, -back);
    }
    case "End": {
      const forward = (weekStart + 6 - weekdayOf(d) + 7) % 7;
      return addDays(d, forward);
    }
    default:
      // GridKey is a closed union, so this is unreachable for typed callers; a value
      // that slips past the types fails loudly instead of returning nothing.
      throw new Error(`unsupported grid key: ${String(key)}`);
  }
}
