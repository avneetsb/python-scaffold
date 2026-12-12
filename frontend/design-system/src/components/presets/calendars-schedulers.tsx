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

export interface CalendarsSchedulersProps {
  events?: readonly SchedulerEvent[];
  label?: string;
}

/** CalendarsSchedulers: the schedule day by day, each day listing its events in order (ADR-0014). */
export function CalendarsSchedulers({
  events = [
    { date: "2026-06-02", title: "Review" },
    { date: "2026-06-01", title: "Kickoff" },
    { date: "2026-06-02", title: "Demo" },
  ],
  label = "Schedule",
}: CalendarsSchedulersProps) {
  if (events.length === 0) return <p aria-label={label}>No events scheduled.</p>;
  return (
    <div aria-label={label}>
      {[...groupByDay(events)].map(([day, titles]) => (
        <section key={day} aria-label={day}>
          <h3>{day}</h3>
          <ul>
            {titles.map((t) => (
              <li key={`${day}-${t}`}>{t}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
