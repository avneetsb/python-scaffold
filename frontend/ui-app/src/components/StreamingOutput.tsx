/**
 * Streaming model output: an append-only token buffer with auto-scroll and a copy button
 * (scaffold-ogp.8.3.4). The buffer is derived from token events in order, so it never rewrites
 * text already shown; a replayed event id is dropped upstream by the run stream reducer.
 */
import { useEffect, useRef } from "react";

import type { RunEvent } from "../api/useRunStream";

interface TokenBody {
  type: string;
  payload: { step?: unknown; text?: unknown };
}

function bodyOf(event: RunEvent): TokenBody | null {
  const data = event.data as { type?: unknown; payload?: unknown } | null;
  if (!data || typeof data.payload !== "object" || data.payload === null) return null;
  const type = typeof data.type === "string" ? data.type : event.type;
  return { type, payload: data.payload as TokenBody["payload"] };
}

/** Concatenates the text of one step's token events, in event order. */
export function tokenBuffer(events: RunEvent[], step: string): string {
  let text = "";
  for (const event of events) {
    const body = bodyOf(event);
    if (body?.type !== "token" || body.payload.step !== step) continue;
    if (typeof body.payload.text === "string") text += body.payload.text;
  }
  return text;
}

export function StreamingOutput({ events, step }: { events: RunEvent[]; step: string }) {
  const text = tokenBuffer(events, step);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // jsdom does not implement scrollIntoView; guard so the component still renders there.
    if (typeof endRef.current?.scrollIntoView === "function") {
      endRef.current.scrollIntoView({ block: "end" });
    }
  }, [text]);

  return (
    <section aria-label="Streaming output" className="space-y-2">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(text);
          }}
          className="rounded border border-gray-300 px-2 py-1 text-xs"
        >
          Copy
        </button>
      </div>
      <pre
        data-testid="streaming-text"
        className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-gray-50 p-3 font-mono text-sm"
      >
        {text}
        <div ref={endRef} />
      </pre>
    </section>
  );
}
