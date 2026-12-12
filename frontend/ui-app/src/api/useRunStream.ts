/**
 * Follows a workflow run's SSE event stream live and survives reconnects (scaffold-ogp.8.3.1).
 *
 * `createRunStream` is the framework-free controller: it owns the EventSource, the exponential
 * backoff, and the event reducer. `useRunStream` is a thin React wrapper around it. Events are
 * deduplicated by their numeric id, so a reconnect that replays from the start never duplicates a
 * step in the UI.
 */
import { useEffect, useState } from "react";

export interface RunEvent {
  id: string;
  type: string;
  data: unknown;
}

export type StreamStatus = "connecting" | "open" | "reconnecting" | "closed";

export interface RunStreamState {
  events: RunEvent[];
  status: StreamStatus;
}

export const TERMINAL_EVENTS: ReadonlySet<string> = new Set([
  "run.succeeded",
  "run.failed",
  "run.cancelled",
]);

/** Appends an event unless its id was already seen (replay after reconnect). */
export function reduceRunEvent(events: RunEvent[], event: RunEvent): RunEvent[] {
  const seq = Number(event.id);
  const tail = events.at(-1);
  const last = tail === undefined ? 0 : Number(tail.id);
  if (Number.isFinite(seq) && seq <= last) {
    return events;
  }
  return [...events, event];
}

/** The subset of EventSource the controller uses; a fake can implement it without the DOM. */
export interface EventSourceLike {
  onopen: (() => void) | null;
  onmessage: ((ev: MessageEvent) => void) | null;
  onerror: (() => void) | null;
  addEventListener: (type: string, listener: (ev: MessageEvent) => void) => void;
  close: () => void;
}

/**
 * Event names the server sends (the SSE `event:` line, one per event type). The browser's
 * onmessage only fires for unnamed events, so each name is subscribed explicitly.
 */
export const KNOWN_EVENT_TYPES: readonly string[] = [
  "run.created",
  "run.succeeded",
  "run.failed",
  "run.cancelled",
  "step.started",
  "step.succeeded",
  "approval.requested",
  "approval.decided",
  "tool.called",
  "token",
];

export interface RunStreamOptions {
  runId: string;
  url: (runId: string) => string;
  EventSourceImpl?: new (url: string) => EventSourceLike;
  onChange: (state: RunStreamState) => void;
  baseDelayMs?: number;
  maxDelayMs?: number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

export interface RunStream {
  state: () => RunStreamState;
  close: () => void;
}

export function createRunStream(options: RunStreamOptions): RunStream {
  // SAFETY: the browser EventSource satisfies the EventSourceLike shape used here (onopen, onmessage,
  // onerror, close); TypeScript cannot relate the DOM constructor to this structural type.
  const EventSourceCtor =
    options.EventSourceImpl ?? (EventSource as unknown as new (url: string) => EventSourceLike);
  const base = options.baseDelayMs ?? 1000;
  const cap = options.maxDelayMs ?? 30_000;
  const setTimer = options.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer =
    options.clearTimer ?? ((h) => clearTimeout(h as ReturnType<typeof setTimeout>));

  let current: RunStreamState = { events: [], status: "connecting" };
  let source: EventSourceLike | null = null;
  let timer: unknown = null;
  let attempt = 0;
  let stopped = false;

  const update = (patch: Partial<RunStreamState>) => {
    current = { ...current, ...patch };
    options.onChange(current);
  };

  const connect = () => {
    if (stopped) return;
    update({ status: "connecting" });
    const s: EventSourceLike = new EventSourceCtor(options.url(options.runId));
    source = s;
    s.onopen = () => {
      attempt = 0;
      update({ status: "open" });
    };
    const onEvent = (ev: MessageEvent) => {
      const payload = safeParse(ev.data);
      const type = typeof payload?.type === "string" ? payload.type : "message";
      const next = reduceRunEvent(current.events, { id: ev.lastEventId, type, data: payload });
      if (next !== current.events) update({ events: next });
      if (TERMINAL_EVENTS.has(type)) {
        stopped = true;
        s.close();
        update({ status: "closed" });
      }
    };
    s.onmessage = onEvent;
    for (const type of KNOWN_EVENT_TYPES) s.addEventListener(type, onEvent);
    s.onerror = () => {
      s.close();
      if (stopped) return;
      update({ status: "reconnecting" });
      const delay = Math.min(cap, base * 2 ** attempt);
      attempt += 1;
      timer = setTimer(connect, delay);
    };
  };

  connect();

  return {
    state: () => current,
    close: () => {
      stopped = true;
      if (timer !== null) clearTimer(timer);
      source?.close();
      update({ status: "closed" });
    },
  };
}

function safeParse(raw: string): { type?: unknown } | null {
  try {
    return JSON.parse(raw) as { type?: unknown };
  } catch {
    return null;
  }
}

/** React hook: follows `runId` live; returns the events so far and the stream status. */
export function useRunStream(runId: string | null, url: (id: string) => string): RunStreamState {
  const [state, setState] = useState<RunStreamState>({ events: [], status: "connecting" });
  useEffect(() => {
    if (runId === null) return;
    setState({ events: [], status: "connecting" });
    const stream = createRunStream({ runId, url, onChange: setState });
    return () => stream.close();
  }, [runId, url]);
  return state;
}
