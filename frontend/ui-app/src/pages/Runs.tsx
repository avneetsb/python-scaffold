/**
 * Runs page: start a workflow run and watch it live (scaffold-ogp.8.3.5).
 *
 * The page takes its API as a prop so the network route is decided at the app root, not here.
 * It composes the stream hook and the timeline; loading, empty and error states are explicit.
 */
import { useState } from "react";

import { type RunStreamState, useRunStream } from "../api/useRunStream";
import { RunTimeline } from "../components/RunTimeline";

export interface StartedRun {
  run_id: string;
  workflow: string;
  status: string;
}

export interface RunsApi {
  startRun: (runId: string, workflow: string) => Promise<StartedRun>;
  decide: (runId: string, step: string, approved: boolean) => Promise<void>;
  streamUrl: (runId: string) => string;
}

export function RunsPage({ api }: { api: RunsApi }) {
  const [workflow, setWorkflow] = useState("");
  const [runId, setRunId] = useState("");
  const [started, setStarted] = useState<StartedRun | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stream: RunStreamState = useRunStream(started?.run_id ?? null, api.streamUrl);

  async function start() {
    setStarting(true);
    setError(null);
    try {
      setStarted(await api.startRun(runId, workflow));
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
          <RunTimeline events={stream.events} />
        </div>
      ) : (
        <p className="text-gray-600">No run yet. Start one above.</p>
      )}
    </section>
  );
}
