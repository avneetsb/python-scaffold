import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export interface SchedulerEvent {
  date: string;
  title: string;
}

/** Events grouped by day, days in date order and events within a day in the order given. */
export function groupByDay(events: readonly SchedulerEvent[]): Map<string, string[]> {
  const days = [...new Set(events.map((e) => e.date))].sort();
  const out = new Map<string, string[]>();
  for (const day of days)
    out.set(
      day,
      events.filter((e) => e.date === day).map((e) => e.title),
    );
  return out;
}

const CONTAINER_NAME = "calendars-schedulers";
const CONTAINER_CSS = [
  "[data-scheduler-root] [data-day] { display: grid; gap: var(--ds-space-2); padding-block: var(--ds-space-2); border-block-start: 1px solid var(--ds-border); }",
  "[data-scheduler-root] ul { margin: 0; padding-inline-start: var(--ds-space-4); }",
  "[data-scheduler-root] time { color: var(--ds-text-muted); font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-scheduler-root] [data-day] { grid-template-columns: 9rem minmax(0, 1fr); align-items: start; }",
  ),
].join("\n");

export interface CalendarsSchedulersProps {
  events?: readonly SchedulerEvent[];
  label?: string;
  loading?: boolean;
  error?: string;
}

/** CalendarsSchedulers: the schedule day by day, each day listing its events in order (ADR-0014). */
export function CalendarsSchedulers({
  events = [
    { date: "2026-06-02", title: "Review" },
    { date: "2026-06-01", title: "Kickoff" },
    { date: "2026-06-02", title: "Demo" },
  ],
  label = "Schedule",
  loading = false,
  error,
}: CalendarsSchedulersProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${label.toLowerCase()}…`}</p>;
  else if (events.length === 0) content = <p className="ds-surface__empty">No events scheduled.</p>;
  else
    content = [...groupByDay(events)].map(([day, titles]) => (
      <section key={day} aria-label={day} data-day="">
        <h4>
          <time dateTime={day}>{day}</time>
        </h4>
        <ul>
          {titles.map((t) => (
            <li key={`${day}-${t}`}>{t}</li>
          ))}
        </ul>
      </section>
    ));
  return (
    <div
      data-scheduler-root=""
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="calendars-schedulers" label={label} aria-label={label}>
        {content}
      </DsSurface>
    </div>
  );
}
