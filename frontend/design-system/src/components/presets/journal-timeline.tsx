import { useId, useState, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export type JournalKind = "entry" | "exit" | "note";
export type JournalFilter = JournalKind | "all";

export interface JournalEvent {
  /** Epoch milliseconds (UTC). */
  at: number;
  kind: JournalKind;
  text: string;
}

const kindLabels: Readonly<Record<JournalKind, string>> = {
  entry: "Entry",
  exit: "Exit",
  note: "Note",
};

/** Events of one kind, or all of them, oldest first. Returns a new array; equal times keep their input order. */
export function timelineFor(
  events: readonly JournalEvent[],
  filter: JournalFilter,
): JournalEvent[] {
  return events
    .filter((e) => filter === "all" || e.kind === filter)
    .slice()
    .sort((a, b) => a.at - b.at);
}

/** Fixed UTC stamp, "2026-12-01 09:30 UTC", so one event reads the same in every time zone. */
export function formatJournalTime(at: number): string {
  return `${new Date(at).toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

const CONTAINER_NAME = "journal-timeline";
const CONTAINER_CSS = [
  "[data-journal-timeline-root] ol { display: grid; gap: var(--ds-space-3); margin: 0; padding: 0 0 0 var(--ds-space-3); list-style: none; border-inline-start: 2px solid var(--ds-border-strong); }",
  "[data-journal-timeline-root] li { font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }",
  "[data-journal-timeline-root] select { box-sizing: border-box; min-height: 44px; min-width: 0; padding-inline: var(--ds-space-2); font: inherit; color: var(--ds-text); background: var(--ds-surface); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-journal-timeline-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-journal-timeline-root] time { display: inline-block; min-width: 14rem; }",
  ),
].join("\n");

export interface JournalTimelineProps {
  events?: readonly JournalEvent[];
  /** The kind the filter starts on; the reader can change it. */
  filter?: JournalFilter;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/**
 * JournalTimeline: one trade's entries, exits and notes in time order, oldest first, so the story reads top to bottom.
 * The kind filter is a labelled select and the count of shown events is announced (ADR-0014).
 */
export function JournalTimeline({
  events = [
    { at: Date.UTC(2026, 11, 1, 9, 30), kind: "entry", text: "Breakout long, 100 at 12.34" },
    { at: Date.UTC(2026, 11, 1, 9, 5), kind: "note", text: "Pre-market plan written" },
    { at: Date.UTC(2026, 11, 1, 15, 45), kind: "exit", text: "Sold 100 at 13.10" },
  ],
  filter = "all",
  label = "Journal timeline",
  disabled = false,
  loading = false,
  error,
}: JournalTimelineProps) {
  const [kind, setKind] = useState<JournalFilter>(filter);
  const filterId = useId();
  const shown = timelineFor(events, kind);
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading journal…</p>;
  else if (events.length === 0)
    content = <p className="ds-surface__empty">No journal entries for this trade.</p>;
  else
    content = (
      <>
        <div>
          <label htmlFor={filterId}>Show</label>{" "}
          <select
            id={filterId}
            value={kind}
            disabled={disabled}
            onChange={(e) => setKind(e.target.value as JournalFilter)}
          >
            <option value="all">All</option>
            <option value="entry">Entries</option>
            <option value="exit">Exits</option>
            <option value="note">Notes</option>
          </select>
        </div>
        <p role="status">
          Showing {shown.length} of {events.length} events.
        </p>
        <ol>
          {shown.map((e) => (
            <li key={`${e.at}-${e.kind}-${e.text}`} data-kind={e.kind}>
              <time dateTime={new Date(e.at).toISOString()}>{formatJournalTime(e.at)}</time>{" "}
              <span>{kindLabels[e.kind]}</span>: {e.text}
            </li>
          ))}
        </ol>
      </>
    );
  return (
    <div
      data-journal-timeline-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="journal-timeline" label={label} aria-label={label} disabled={disabled}>
        {content}
      </DsSurface>
    </div>
  );
}
