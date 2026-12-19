import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export interface FeedItem {
  at: number;
  text: string;
}

/** Newest first by timestamp; equal timestamps keep their given order. Returns a new array. */
export function newestFirst(items: readonly FeedItem[]): FeedItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => b.item.at - a.item.at || a.index - b.index)
    .map((x) => x.item);
}

const CONTAINER_NAME = "activity-feeds";
const CONTAINER_CSS = [
  "[data-activity-feeds-root] ul { display: grid; gap: var(--ds-space-2); margin: 0; padding: 0; list-style: none; }",
  "[data-activity-feeds-root] li { padding-block: var(--ds-space-1); border-bottom: 1px solid var(--ds-border); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-activity-feeds-root] ul { gap: var(--ds-space-3); } [data-activity-feeds-root] li { padding-block: var(--ds-space-2); }",
  ),
].join("\n");

export interface ActivityFeedsProps {
  items?: readonly FeedItem[];
  limit?: number;
  label?: string;
  loading?: boolean;
  error?: string;
}

/**
 * ActivityFeeds: recent events, newest first, showing at most `limit` entries and saying how many are hidden; an
 * empty feed says so (ADR-0014).
 */
export function ActivityFeeds({
  items = [
    { at: 100, text: "Ada commented" },
    { at: 300, text: "Grace merged a change" },
    { at: 200, text: "Linus reviewed" },
  ],
  limit = 2,
  label = "Recent activity",
  loading = false,
  error,
}: ActivityFeedsProps) {
  const ordered = newestFirst(items);
  const shown = ordered.slice(0, Math.max(0, limit));
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${label.toLowerCase()}…`}</p>;
  else if (ordered.length === 0) content = <p className="ds-surface__empty">No recent activity.</p>;
  else
    content = (
      <>
        <ul>
          {shown.map((item) => (
            <li key={`${item.at}-${item.text}`}>{item.text}</li>
          ))}
        </ul>
        {shown.length < ordered.length ? (
          <p>
            Showing {shown.length} of {ordered.length} events.
          </p>
        ) : null}
      </>
    );
  return (
    <div
      data-activity-feeds-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="activity-feeds" label={label} aria-label={label}>
        {content}
      </DsSurface>
    </div>
  );
}
