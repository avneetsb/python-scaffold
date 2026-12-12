export interface AuditEvent {
  at: number;
  actor: string;
  action: string;
}

/** Events by one actor, newest first; an empty actor filter keeps every event. Returns a new array. */
export function auditFor(events: readonly AuditEvent[], actor: string): AuditEvent[] {
  const wanted = actor.trim().toLowerCase();
  return events
    .filter((e) => wanted === "" || e.actor.toLowerCase() === wanted)
    .slice()
    .sort((a, b) => b.at - a.at);
}

export interface AuditTrailLogsProps {
  events?: readonly AuditEvent[];
  actor?: string;
  label?: string;
}

/** AuditTrailLogs: who did what and when, newest first, filterable by person so a review stays focused (ADR-0014). */
export function AuditTrailLogs({
  events = [
    { at: 1, actor: "ada", action: "Created invoice" },
    { at: 3, actor: "grace", action: "Approved invoice" },
    { at: 2, actor: "ada", action: "Edited amount" },
  ],
  actor = "",
  label = "Audit trail",
}: AuditTrailLogsProps) {
  return (
    <ol aria-label={label}>
      {auditFor(events, actor).map((e) => (
        <li key={`${e.at}-${e.actor}-${e.action}`}>
          {e.actor}: {e.action} (t{e.at})
        </li>
      ))}
    </ol>
  );
}
