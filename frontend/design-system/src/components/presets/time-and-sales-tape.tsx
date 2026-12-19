import { changeDirection, type ChangeDirection } from "../kernels/streaming";
import { formatTickPrice } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { roundToTick } from "../../finance/instrument";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "time-and-sales-tape";
const CONTAINER_CSS = [
  "[data-time-and-sales-tape-root] ol { display: grid; gap: var(--ds-space-1); margin: 0; padding: 0; list-style: none; max-block-size: 24rem; overflow: auto; }",
  "[data-time-and-sales-tape-root] li { display: grid; grid-template-columns: auto 1fr auto auto; gap: var(--ds-space-2); align-items: baseline; font-variant-numeric: tabular-nums; }",
  "[data-time-and-sales-tape-root] p { margin: 0 0 var(--ds-space-2); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-time-and-sales-tape-root] li { gap: var(--ds-space-4); }",
  ),
].join("\n");

/** One executed trade as the feed reports it: time in epoch milliseconds, price in minor units, size in shares. */
export interface TapePrint {
  readonly timeMs: number;
  readonly priceMinor: number;
  readonly quantity: number;
}

export interface TapeRow {
  readonly timeMs: number;
  /** Price rounded to the tick grid, in minor units. */
  readonly priceMinor: bigint;
  readonly quantity: bigint;
  /** Direction of this print against the print before it in time; "none" for the first print or no change. */
  readonly direction: ChangeDirection;
  readonly first: boolean;
}

/**
 * Tape rows, newest first. Prints are ordered by time (stable for equal times), each price is rounded to the tick, and
 * each print's direction is compared with the previous print in time, so the tape shows up and down ticks. Pure.
 */
export function tapeRows(prints: readonly TapePrint[], tickSizeMinor: number): TapeRow[] {
  const tick = BigInt(tickSizeMinor);
  const ordered = prints
    .map((p, index) => ({ ...p, index }))
    .sort((a, b) => a.timeMs - b.timeMs || a.index - b.index);
  const rows: TapeRow[] = ordered.map((p, i) => {
    const priceMinor = roundToTick(BigInt(p.priceMinor), tick);
    const previous = i === 0 ? null : ordered[i - 1];
    const previousMinor = previous ? roundToTick(BigInt(previous.priceMinor), tick) : null;
    return {
      timeMs: p.timeMs,
      priceMinor,
      quantity: BigInt(p.quantity),
      direction: changeDirection(
        previousMinor === null ? null : Number(previousMinor),
        Number(priceMinor),
      ),
      first: i === 0,
    };
  });
  return rows.reverse();
}

const DEFAULT_PRINTS: readonly TapePrint[] = [
  { timeMs: Date.UTC(2026, 11, 12, 14, 0, 0), priceMinor: 10000, quantity: 100 },
  { timeMs: Date.UTC(2026, 11, 12, 14, 0, 1), priceMinor: 10025, quantity: 200 },
  { timeMs: Date.UTC(2026, 11, 12, 14, 0, 2), priceMinor: 10025, quantity: 50 },
  { timeMs: Date.UTC(2026, 11, 12, 14, 0, 3), priceMinor: 9975, quantity: 300 },
];

const TICK_WORDS: Readonly<Record<ChangeDirection, string>> = {
  up: "Up tick",
  down: "Down tick",
  none: "No change",
};

export interface TimeAndSalesTapeProps {
  prints?: readonly TapePrint[];
  tickSizeMinor?: number;
  currency?: string;
  /** IANA time zone for the time column. */
  timeZone?: string;
  label?: string;
}

/**
 * TimeAndSalesTape: executed trades, newest first, each with its time, price, size and tick direction written in
 * words. The list is a log: new prints are added in order and are not announced one by one, so the reader moves
 * through it at their own pace (ARIA log role, aria-live off). The tick word carries the direction, not the color.
 */
export function TimeAndSalesTape({
  prints = DEFAULT_PRINTS,
  tickSizeMinor = 5,
  currency = "USD",
  timeZone = "UTC",
  label = "Time and sales",
}: TimeAndSalesTapeProps) {
  const rows = tapeRows(prints, tickSizeMinor);
  const timeFormat = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  return (
    <div
      data-time-and-sales-tape-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="time-and-sales-tape" label={label} aria-label={label}>
        {rows.length === 0 ? (
          <p className="ds-surface__empty">No prints yet.</p>
        ) : (
          <>
            <p>Newest first.</p>
            <ol role="log" aria-live="off" aria-label={label} tabIndex={0}>
              {rows.map((r, index) => (
                <li key={index} data-direction={r.direction}>
                  <time dateTime={new Date(r.timeMs).toISOString()}>
                    {timeFormat.format(new Date(r.timeMs))}
                  </time>
                  <span>{formatTickPrice(r.priceMinor, BigInt(tickSizeMinor), currency)}</span>
                  <span>{r.quantity.toString()}</span>
                  <span>{r.first ? "First print" : TICK_WORDS[r.direction]}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </DsSurface>
    </div>
  );
}
