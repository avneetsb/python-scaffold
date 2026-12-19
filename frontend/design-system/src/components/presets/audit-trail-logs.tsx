import { useId, useState, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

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

const CONTAINER_NAME = "audit-trail-logs";
const CONTAINER_CSS = [
  "[data-audit-trail-logs-root] ol { display: grid; gap: var(--ds-space-2); margin: 0; padding-inline-start: var(--ds-space-4); }",
  "[data-audit-trail-logs-root] input { min-height: 44px; min-width: 0; width: 100%; box-sizing: border-box; padding-inline: var(--ds-space-2); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-audit-trail-logs-root] form { display: flex; align-items: end; gap: var(--ds-space-3); } [data-audit-trail-logs-root] input { width: auto; min-width: 16rem; }",
  ),
].join("\n");

export interface AuditTrailLogsProps {
  events?: readonly AuditEvent[];
  /** The person the filter starts on; the reader can change it. */
  actor?: string;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/**
 * AuditTrailLogs: who did what and when, newest first, filterable by person so a review stays focused. The filter is
 * a labelled field and the count of shown events is announced (ADR-0014).
 */
export function AuditTrailLogs({
  events = [
    { at: 1, actor: "ada", action: "Created invoice" },
    { at: 3, actor: "grace", action: "Approved invoice" },
    { at: 2, actor: "ada", action: "Edited amount" },
  ],
  actor = "",
  label = "Audit trail",
  disabled = false,
  loading = false,
  error,
}: AuditTrailLogsProps) {
  const [filter, setFilter] = useState(actor);
  const inputId = useId();
  const shown = auditFor(events, filter);
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading audit trail…</p>;
  else if (events.length === 0)
    content = <p className="ds-surface__empty">No audit events recorded.</p>;
  else
    content = (
      <>
        <form role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={inputId}>Filter by person</label>
          <input
            id={inputId}
            type="text"
            value={filter}
            disabled={disabled}
            onChange={(e) => setFilter(e.target.value)}
          />
        </form>
        <p role="status">
          Showing {shown.length} of {events.length} events.
        </p>
        <ol>
          {shown.map((e) => (
            <li key={`${e.at}-${e.actor}-${e.action}`}>
              {e.actor}: {e.action} (t{e.at})
            </li>
          ))}
        </ol>
      </>
    );
  return (
    <div
      data-audit-trail-logs-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="audit-trail-logs" label={label} aria-label={label} disabled={disabled}>
        {content}
      </DsSurface>
    </div>
  );
}
