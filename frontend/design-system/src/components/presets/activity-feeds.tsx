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

export interface ActivityFeedsProps {
  items?: readonly FeedItem[];
  limit?: number;
  label?: string;
}

/** ActivityFeeds: recent events, newest first, showing at most `limit` entries; an empty feed says so (ADR-0014). */
export function ActivityFeeds({
  items = [
    { at: 100, text: "Ada commented" },
    { at: 300, text: "Grace merged a change" },
    { at: 200, text: "Linus reviewed" },
  ],
  limit = 2,
  label = "Recent activity",
}: ActivityFeedsProps) {
  const shown = newestFirst(items).slice(0, Math.max(0, limit));
  if (shown.length === 0) return <p aria-label={label}>No recent activity.</p>;
  return (
    <ul aria-label={label}>
      {shown.map((item) => (
        <li key={`${item.at}-${item.text}`}>{item.text}</li>
      ))}
    </ul>
  );
}
