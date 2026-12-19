/**
 * Streaming feed adapter contract: sequence numbers, gap detection, reconnect
 * backoff and coalescing. Transport-agnostic (decision D9).
 *
 * Pure TypeScript, no React, no socket. The tracker classifies each message
 * by its sequence number: accept (the next one), duplicate (already seen), or
 * gap (one or more messages missing, so the caller must recover with a
 * snapshot). Backoff is deterministic (no jitter) so tests are exact; jitter
 * is the transport's choice. Coalescing keeps the latest value per key so a
 * render frame applies at most one update per key.
 */

export interface SeqState {
  readonly last: number | null; // last accepted sequence number, or null before the first
}

export type SeqAction =
  | { readonly kind: "accept"; readonly state: SeqState }
  | { readonly kind: "duplicate"; readonly state: SeqState }
  | {
      readonly kind: "gap";
      readonly missingFrom: number;
      readonly missingTo: number;
      readonly state: SeqState;
    };

export const INITIAL_SEQ: SeqState = { last: null };

/** Classify one message by sequence number. Pure. Sequence numbers are positive integers. */
export function onSequence(state: SeqState, seq: number): SeqAction {
  if (!Number.isSafeInteger(seq) || seq < 1)
    throw new Error(`Sequence must be a positive integer: ${seq}`);
  if (state.last === null) return { kind: "accept", state: { last: seq } };
  if (seq <= state.last) return { kind: "duplicate", state };
  if (seq === state.last + 1) return { kind: "accept", state: { last: seq } };
  return {
    kind: "gap",
    missingFrom: state.last + 1,
    missingTo: seq - 1,
    state: { last: seq },
  };
}

/**
 * Deterministic capped exponential backoff for reconnect attempt `attempt`
 * (0-based): min(cap, base * 2^attempt). Integer milliseconds. Pure.
 */
export function backoffMs(attempt: number, baseMs: number, capMs: number): number {
  if (!Number.isSafeInteger(attempt) || attempt < 0)
    throw new Error(`Attempt must be a non-negative integer: ${attempt}`);
  if (baseMs <= 0 || capMs <= 0) throw new Error("Base and cap must be positive");
  const grown = baseMs * 2 ** Math.min(attempt, 52);
  return Math.min(capMs, Number.isSafeInteger(grown) ? grown : capMs);
}

export interface KeyedUpdate<V> {
  readonly key: string;
  readonly value: V;
}

/**
 * Coalesce updates in arrival order: the latest value per key wins, and the
 * output keeps each key at the position of its first arrival. Pure.
 */
export function coalesce<V>(updates: readonly KeyedUpdate<V>[]): KeyedUpdate<V>[] {
  const latest = new Map<string, V>();
  for (const u of updates) latest.set(u.key, u.value);
  return [...latest.entries()].map(([key, value]) => ({ key, value }));
}
