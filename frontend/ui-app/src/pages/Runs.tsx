/**
 * Runs page: start a workflow run and watch it live (scaffold-ogp.8.3.5).
 *
 * The page takes its API as a prop so the network route is decided at the app root, not here.
 * It composes the stream hook and the timeline; loading, empty and error states are explicit.
 */
import { useEffect, useState } from "react";

import { type RunStreamState, useRunStream } from "../api/useRunStream";
import { ApprovalCard } from "../components/ApprovalCard";
import type { RunEvent } from "../api/useRunStream";
import { RunTimeline } from "../components/RunTimeline";

export interface StartedRun {
  run_id: string;
  workflow: string;
  status: string;
}

export interface RunSummary {
  run_id: string;
  workflow: string;
  status: string;
}

export interface RunsApi {
  listRuns: () => Promise<RunSummary[]>;
  startRun: (
    runId: string,
    workflow: string,
    input?: Record<string, unknown>,
  ) => Promise<StartedRun>;
  decide: (runId: string, step: string, approved: boolean) => Promise<void>;
  streamUrl: (runId: string) => string;
}

export interface PendingApproval {
  step: string;
  reason: string;
}

/** The step still waiting for an owner decision: the latest request with no later decision for it. */
export function pendingApproval(events: RunEvent[]): PendingApproval | null {
  let pending: PendingApproval | null = null;
  for (const event of events) {
    const data = event.data as { payload?: Record<string, unknown> } | null;
    const payload: Record<string, unknown> = data?.payload ?? {};
    const step = typeof payload.step === "string" ? payload.step : null;
    if (event.type === "approval.requested" && step !== null) {
      pending = { step, reason: String(payload.reason ?? "") };
    } else if (event.type === "approval.decided" && pending !== null && pending.step === step) {
      pending = null;
    }
  }
  return pending;
}

export function RunsPage({ api }: { api: RunsApi }) {
  const [workflow, setWorkflow] = useState("");
  const [runId, setRunId] = useState("");
  const [url, setUrl] = useState("");
  const [started, setStarted] = useState<StartedRun | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<RunSummary[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);

  async function refresh() {
    try {
      setHistory(await api.listRuns());
      setHistoryError(null);
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : String(err));
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const stream: RunStreamState = useRunStream(started?.run_id ?? null, api.streamUrl);
  const pending = pendingApproval(stream.events);

  async function start() {
    setStarting(true);
    setError(null);
    try {
      const input = url.trim() ? { url: url.trim() } : undefined;
      setStarted(
        input ? await api.startRun(runId, workflow, input) : await api.startRun(runId, workflow),
      );
      void refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setStarting(false);
    }
  }

  return (
    <section aria-label="Runs" className="space-y-4">
      <h1 className="text-xl font-semibold">Runs</h1>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void start();
        }}
      >
        <label>
          Workflow <input value={workflow} onChange={(e) => setWorkflow(e.target.value)} />
        </label>
        <label>
          Input URL <input value={url} onChange={(e) => setUrl(e.target.value)} />
        </label>
        <label>
          Run id <input value={runId} onChange={(e) => setRunId(e.target.value)} />
        </label>
        <button type="submit" disabled={starting || !workflow || !runId}>
          Start run
        </button>
        {starting ? <span role="status">Starting…</span> : null}
      </form>
      {error ? (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      ) : null}
      {started ? (
        <div>
          <p>
            Run <code>{started.run_id}</code> ({started.workflow}) is {started.status}.
          </p>
          <p className="text-sm text-gray-600">Stream: {stream.status}</p>
          {pending ? (
            <ApprovalCard
              runId={started.run_id}
              step={pending.step}
              decide={(approved) => api.decide(started.run_id, pending.step, approved)}
            />
          ) : null}
          <RunTimeline events={stream.events} />
        </div>
      ) : (
        <p className="text-gray-600">No run yet. Start one above.</p>
      )}
      <section aria-label="Run history">
        <h2 className="text-lg font-semibold">History</h2>
        {historyError ? (
          <p role="alert" className="text-red-700">
            {historyError}
          </p>
        ) : null}
        {history.length === 0 ? (
          <p className="text-gray-600">No prior runs.</p>
        ) : (
          <ul>
            {history.map((run) => (
              <li key={run.run_id} data-testid={`history-${run.run_id}`}>
                <code>{run.run_id}</code> {run.workflow} — {run.status}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
