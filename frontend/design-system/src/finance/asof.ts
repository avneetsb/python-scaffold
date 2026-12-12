/**
 * Point-in-time (as-of) series contract: the value of a period as it could be
 * known at time t, with no look-ahead and with revisions kept.
 *
 * Pure TypeScript, no React. Each observation records a value (integer minor
 * units, bigint), the period it describes, and the time it became known (for
 * example the filing time). A query at time t sees only observations known at
 * or before t, and of those the most recently known revision wins. Values
 * known after t are never returned, so a backtest cannot read a figure before
 * it was published (fin-compare research: as-of semantics).
 */

export interface Observation {
  readonly period: string; // e.g. "2026Q3"
  readonly valueMinor: bigint;
  readonly knownAtMs: number; // epoch milliseconds when this value became known
}

/**
 * Value of `period` as known at time `atMs`: the latest-known observation of
 * that period with knownAtMs <= atMs. Null when nothing was yet known. Pure.
 */
export function valueAsOf(
  observations: readonly Observation[],
  period: string,
  atMs: number,
): Observation | null {
  let best: Observation | null = null;
  for (const o of observations) {
    if (o.period !== period || o.knownAtMs > atMs) continue;
    if (best === null || o.knownAtMs > best.knownAtMs) best = o;
  }
  return best;
}

/** All revisions of a period known at or before `atMs`, oldest first. Pure. */
export function revisionsAsOf(
  observations: readonly Observation[],
  period: string,
  atMs: number,
): Observation[] {
  return observations
    .filter((o) => o.period === period && o.knownAtMs <= atMs)
    .sort((a, b) => a.knownAtMs - b.knownAtMs);
}
