/**
 * Typed API client for the scaffold services.
 *
 * The UI is served same-origin through Traefik, so calls use relative URLs:
 * `/api/*` reaches example-service and `/ml/*` reaches ml-service. (Bead 6.4
 * names scaffold-http, which is Python-only; this is the TS equivalent.)
 * Page-exclusive endpoint helpers were removed with the sample pages
 * (scaffold-7xi.9.9); what remains is health polling and the Showcase-owned
 * workflow run API behind the approval demo.
 */

export interface HealthResponse {
  status: string;
  checks?: Record<string, string>;
  model_registered?: boolean;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`${response.status} ${response.statusText}: ${detail}`.slice(0, 300));
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

/** example-service endpoints (via the /api Traefik route). */
export const api = {
  health: () => request<HealthResponse>("/api/health"),
};

/** ml-service endpoints (via the /ml Traefik route). */
export const mlApi = {
  health: () => request<HealthResponse>("/ml/health"),
};

/**
 * workflow-service run API (via the /workflows Traefik route, which strips the prefix).
 * Request bodies match the generated workflow-service types (CreateRunBody, ApproveBody).
 */
export const workflowApi = {
  startRun: (runId: string, workflow: string, input?: Record<string, unknown>) =>
    request<{ run_id: string; workflow: string; status: string }>("/workflows/runs", {
      method: "POST",
      body: JSON.stringify(
        input ? { run_id: runId, workflow, input } : { run_id: runId, workflow },
      ),
    }),
  decide: (runId: string, step: string, approved: boolean, actor = "owner") =>
    request<void>(`/workflows/runs/${encodeURIComponent(runId)}/approve`, {
      method: "POST",
      body: JSON.stringify({ actor, approved, step }),
    }),
  listRuns: () =>
    request<{ run_id: string; workflow: string; status: string }[]>("/workflows/runs"),
  streamUrl: (runId: string) => `/workflows/runs/${encodeURIComponent(runId)}/events`,
};
