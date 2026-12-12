/**
 * Run event stream: follows a run live and survives reconnects (scaffold-ogp.8.3.1).
 * Tests use a mocked EventSource and fake timers; no network.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createRunStream,
  reduceRunEvent,
  type EventSourceLike,
  type RunEvent,
  type RunStreamState,
} from "./useRunStream";

function only<T>(items: T[], index: number): T {
  const found = items[index];
  if (found === undefined) throw new Error(`no item at ${index}`);
  return found;
}

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  closed = false;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: string; lastEventId: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  listeners: Record<string, Array<(ev: { data: string; lastEventId: string }) => void>> = {};
  constructor(public url: string) {
    FakeEventSource.instances.push(this);
  }
  addEventListener(type: string, listener: (ev: { data: string; lastEventId: string }) => void) {
    (this.listeners[type] ??= []).push(listener);
  }
  close() {
    this.closed = true;
  }
}

function emitNamed(source: FakeEventSource, id: number, type: string) {
  const ev = { data: JSON.stringify({ type, seq: id }), lastEventId: String(id) };
  for (const listener of source.listeners[type] ?? []) listener(ev);
}

function emit(source: FakeEventSource, id: number, type: string) {
  source.onmessage?.({ data: JSON.stringify({ type, seq: id }), lastEventId: String(id) });
}

beforeEach(() => {
  FakeEventSource.instances = [];
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useRunStream reducer", () => {
  it("appends events in order and drops replayed ids", () => {
    let events: RunEvent[] = [];
    events = reduceRunEvent(events, { id: "1", type: "run.started", data: {} });
    events = reduceRunEvent(events, { id: "2", type: "step.succeeded", data: {} });
    events = reduceRunEvent(events, { id: "2", type: "step.succeeded", data: {} });
    events = reduceRunEvent(events, { id: "3", type: "run.succeeded", data: {} });
    expect(events.map((e) => e.id)).toEqual(["1", "2", "3"]);
  });
});

describe("useRunStream controller", () => {
  it("follows events and closes without reconnecting on a terminal event", () => {
    const states: string[] = [];
    const stream = createRunStream({
      runId: "r1",
      url: (id: string) => `/runs/${id}/events`,
      EventSourceImpl: FakeEventSource as unknown as new (url: string) => EventSourceLike,
      onChange: (s: RunStreamState) => states.push(s.status),
    });
    const source = only(FakeEventSource.instances, 0);
    source.onopen?.();
    emit(source, 1, "run.started");
    emit(source, 2, "run.succeeded");
    expect(stream.state().events.map((e: RunEvent) => e.type)).toEqual([
      "run.started",
      "run.succeeded",
    ]);
    expect(stream.state().status).toBe("closed");
    expect(source.closed).toBe(true);
    vi.advanceTimersByTime(60_000);
    expect(FakeEventSource.instances).toHaveLength(1);
    expect(states).toContain("open");
  });

  it("reconnects after an error with growing, capped backoff", () => {
    const stream = createRunStream({
      runId: "r2",
      url: (id: string) => `/runs/${id}/events`,
      EventSourceImpl: FakeEventSource as unknown as new (url: string) => EventSourceLike,
      onChange: () => {},
      baseDelayMs: 100,
      maxDelayMs: 300,
    });
    only(FakeEventSource.instances, 0).onerror?.();
    expect(stream.state().status).toBe("reconnecting");
    vi.advanceTimersByTime(99);
    expect(FakeEventSource.instances).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.instances).toHaveLength(2);
    only(FakeEventSource.instances, 1).onerror?.();
    vi.advanceTimersByTime(200);
    expect(FakeEventSource.instances).toHaveLength(3);
    only(FakeEventSource.instances, 2).onerror?.();
    vi.advanceTimersByTime(299);
    expect(FakeEventSource.instances).toHaveLength(3);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.instances).toHaveLength(4);
  });

  it("does not duplicate events when the stream replays from the start after reconnect", () => {
    const stream = createRunStream({
      runId: "r3",
      url: (id: string) => `/runs/${id}/events`,
      EventSourceImpl: FakeEventSource as unknown as new (url: string) => EventSourceLike,
      onChange: () => {},
      baseDelayMs: 10,
    });
    const first = only(FakeEventSource.instances, 0);
    first.onopen?.();
    emit(first, 1, "run.started");
    emit(first, 2, "step.succeeded");
    first.onerror?.();
    vi.advanceTimersByTime(10);
    const second = only(FakeEventSource.instances, 1);
    second.onopen?.();
    emit(second, 1, "run.started");
    emit(second, 2, "step.succeeded");
    emit(second, 3, "run.succeeded");
    expect(stream.state().events.map((e: RunEvent) => e.id)).toEqual(["1", "2", "3"]);
  });
});

describe("named SSE events", () => {
  it("reduces events the server sends with an event name", () => {
    const states: Array<{ events: Array<{ type: string }> }> = [];
    const stream = createRunStream({
      runId: "r-named",
      url: (id) => `/workflows/runs/${id}/events`,
      EventSourceImpl: FakeEventSource as unknown as new (url: string) => EventSourceLike,
      onChange: (state) => states.push(state),
    });
    const source = FakeEventSource.instances[0] as FakeEventSource;
    emitNamed(source, 1, "step.started");
    expect(states.at(-1)?.events.map((e) => e.type)).toEqual(["step.started"]);
    stream.close();
  });
});
