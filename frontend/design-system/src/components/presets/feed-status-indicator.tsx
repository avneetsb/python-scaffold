import { backoffMs, INITIAL_SEQ, onSequence } from "../../finance/feed";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "feed-status-indicator";
const CONTAINER_CSS = [
  "[data-feed-status-indicator-root] p { margin: 0; }",
  "[data-feed-status-indicator-root] ul { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); margin: var(--ds-space-2) 0 0; padding: 0; list-style: none; }",
  "[data-feed-status-indicator-root] li { min-height: 44px; display: inline-flex; align-items: center; }",
  "[data-feed-status-indicator-root] [data-dot] { inline-size: 0.75rem; block-size: 0.75rem; border-radius: var(--ds-radius-full); margin-inline-end: var(--ds-space-2); background: var(--ds-text-muted); }",
  "[data-feed-status-indicator-root] [data-connection='connected'] [data-dot] { background: var(--ds-color-success-600); }",
  "[data-feed-status-indicator-root] [data-connection='reconnecting'] [data-dot] { background: var(--ds-color-warning-600); }",
  "[data-feed-status-indicator-root] [data-connection='disconnected'] [data-dot] { background: var(--ds-color-danger-600); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-feed-status-indicator-root] ul { gap: var(--ds-space-3); }",
  ),
].join("\n");

export type FeedConnection = "connected" | "reconnecting" | "disconnected";

/** The result of replaying received sequence numbers through the feed contract. */
export interface SequenceReport {
  /** Last accepted sequence number, or null before the first message. */
  readonly last: number | null;
  readonly duplicates: number;
  /** Missing sequence numbers, inclusive, in arrival order. */
  readonly gaps: readonly { readonly missingFrom: number; readonly missingTo: number }[];
}

/**
 * Replay received sequence numbers through the feed contract (finance/feed): each message is accepted, a duplicate is
 * counted and ignored, and a jump records the missing range. Throws on a sequence number that is not a positive
 * integer, as the contract does. Pure.
 */
export function sequenceReport(seqs: readonly number[]): SequenceReport {
  let state = INITIAL_SEQ;
  let duplicates = 0;
  const gaps: { missingFrom: number; missingTo: number }[] = [];
  for (const seq of seqs) {
    const action = onSequence(state, seq);
    if (action.kind === "duplicate") duplicates += 1;
    if (action.kind === "gap")
      gaps.push({ missingFrom: action.missingFrom, missingTo: action.missingTo });
    state = action.state;
  }
  return { last: state.last, duplicates, gaps };
}

const CONNECTION_WORDS: Readonly<Record<FeedConnection, string>> = {
  connected: "Live",
  reconnecting: "Reconnecting",
  disconnected: "Disconnected",
};

export interface FeedStatusIndicatorProps {
  connection?: FeedConnection;
  /** Sequence numbers received, in arrival order. */
  seqs?: readonly number[];
  /** Reconnect attempt number, counted from 0; sets the delay before the next retry. */
  reconnectAttempt?: number;
  label?: string;
}

/**
 * FeedStatusIndicator: the state of a streaming feed in words: live, reconnecting or disconnected, with the last
 * sequence number, any duplicates ignored, and any gap that needs a snapshot before updates are applied. The dot is
 * decoration; the words carry the state (WCAG 1.4.1). A reconnect shows its backoff delay (base 500 ms, cap 30 s).
 */
export function FeedStatusIndicator({
  connection = "connected",
  seqs = [],
  reconnectAttempt = 0,
  label = "Feed status",
}: FeedStatusIndicatorProps) {
  const report = sequenceReport(seqs);
  const items: string[] = [];
  if (report.last !== null) items.push(`Last sequence ${report.last}`);
  if (report.duplicates > 0)
    items.push(
      `${report.duplicates} duplicate ${report.duplicates === 1 ? "message" : "messages"} ignored`,
    );
  for (const gap of report.gaps) {
    items.push(
      gap.missingFrom === gap.missingTo
        ? `Gap: sequence ${gap.missingFrom} missing; recover with a snapshot`
        : `Gap: sequences ${gap.missingFrom} to ${gap.missingTo} missing; recover with a snapshot`,
    );
  }
  if (connection === "reconnecting")
    items.push(
      `Next retry in ${backoffMs(reconnectAttempt, 500, 30000)} ms (attempt ${reconnectAttempt + 1})`,
    );
  return (
    <div
      data-feed-status-indicator-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="feed-status-indicator" label={label} aria-label={label}>
        <div data-connection={connection}>
          <p role="status">
            <span data-dot="" aria-hidden="true" />
            {CONNECTION_WORDS[connection]}
          </p>
          {items.length > 0 ? (
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </DsSurface>
    </div>
  );
}
