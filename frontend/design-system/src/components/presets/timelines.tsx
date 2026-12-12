export interface TimelineEvent {
  date: string;
  text: string;
}

/** Orders events oldest first by ISO date (YYYY-MM-DD). Events without a valid date are placed last. */
export function orderTimeline(events: readonly TimelineEvent[]): TimelineEvent[] {
  const valid = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);
  return [...events].sort((a, b) => {
    const va = valid(a.date);
    const vb = valid(b.date);
    if (va !== vb) return va ? -1 : 1;
    if (a.date < b.date) return -1;
    if (a.date > b.date) return 1;
    return 0;
  });
}

export interface TimelinesProps {
  events?: readonly TimelineEvent[];
  label?: string;
}

/**
 * Timelines: a dated sequence of events, oldest first; undated entries are kept at the end rather than guessed,
 * and an empty history says so (ADR-0014).
 */
export function Timelines({
  events = [
    { date: "2026-03-02", text: "Project created" },
    { date: "2026-01-15", text: "Kick-off meeting" },
  ],
  label = "History",
}: TimelinesProps) {
  const ordered = orderTimeline(events);
  if (ordered.length === 0) return <p aria-label={label}>No events recorded.</p>;
  return (
    <ol aria-label={label}>
      {ordered.map((e) => (
        <li key={`${e.date}-${e.text}`}>
          <time dateTime={e.date}>{e.date}</time> {e.text}
        </li>
      ))}
    </ol>
  );
}
