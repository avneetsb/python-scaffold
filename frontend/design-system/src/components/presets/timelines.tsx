import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export interface TimelineEvent {
  date: string;
  text: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Orders events oldest first by ISO date (YYYY-MM-DD). Events without a valid date are placed last. */
export function orderTimeline(events: readonly TimelineEvent[]): TimelineEvent[] {
  return [...events].sort((a, b) => {
    const va = ISO_DATE.test(a.date);
    const vb = ISO_DATE.test(b.date);
    if (va !== vb) return va ? -1 : 1;
    if (a.date < b.date) return -1;
    if (a.date > b.date) return 1;
    return 0;
  });
}

const CONTAINER_NAME = "timelines";
const CONTAINER_CSS = [
  "[data-timelines-root] ol { display: grid; gap: var(--ds-space-2); margin: 0; padding-inline-start: var(--ds-space-4); }",
  "[data-timelines-root] time { color: var(--ds-text-muted); font-variant-numeric: tabular-nums; }",
  containerRule(CONTAINER_NAME, "md", "[data-timelines-root] ol { gap: var(--ds-space-3); }"),
].join("\n");

export interface TimelinesProps {
  events?: readonly TimelineEvent[];
  label?: string;
  loading?: boolean;
  error?: string;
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
  loading = false,
  error,
}: TimelinesProps) {
  const ordered = orderTimeline(events);
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${label.toLowerCase()}…`}</p>;
  else if (ordered.length === 0) content = <p className="ds-surface__empty">No events recorded.</p>;
  else
    content = (
      <ol>
        {ordered.map((e) => (
          <li key={`${e.date}-${e.text}`}>
            {ISO_DATE.test(e.date) ? (
              <>
                <time dateTime={e.date}>{e.date}</time> {e.text}
              </>
            ) : (
              e.text
            )}
          </li>
        ))}
      </ol>
    );
  return (
    <div
      data-timelines-root=""
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="timelines" label={label} aria-label={label}>
        {content}
      </DsSurface>
    </div>
  );
}
