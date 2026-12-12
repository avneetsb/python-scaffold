/**
 * Typed API client for the scaffold services.
 *
 * The UI is served same-origin through Traefik, so calls use relative URLs:
 * `/api/*` reaches example-service and `/ml/*` reaches ml-service. (Bead 6.4
 * names scaffold-http, which is Python-only; this is the TS equivalent.)
 */

export interface HealthResponse {
  status: string;
  checks?: Record<string, string>;
  model_registered?: boolean;
}

export interface Item {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface MetricSample {
  time: string;
  name: string;
  value: number;
  tags: string | null;
}

export interface TrainResponse {
  run_id: string;
  model_name: string;
  version: string;
  final_loss: number;
}

export interface PredictResponse {
  x: number;
  y_pred: number;
  model_version: string;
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
  listItems: () => request<Item[]>("/api/items"),
  createItem: (body: { name: string; description?: string | null }) =>
    request<Item>("/api/items", { method: "POST", body: JSON.stringify(body) }),
  deleteItem: (id: number) => request<void>(`/api/items/${id}`, { method: "DELETE" }),
  ingestEvent: (body: { type: string; payload?: Record<string, unknown> }) =>
    request<{ accepted: boolean; sequence: number }>("/api/events", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  listMetrics: (name?: string) =>
    request<MetricSample[]>(
      `/api/metrics/samples${name ? `?name=${encodeURIComponent(name)}` : ""}`,
    ),
};

/** ml-service endpoints (via the /ml Traefik route). */
export const mlApi = {
  health: () => request<HealthResponse>("/ml/health"),
  train: (body: { n_samples?: number; epochs?: number }) =>
    request<TrainResponse>("/ml/train", { method: "POST", body: JSON.stringify(body) }),
  predict: (x: number) =>
    request<PredictResponse>("/ml/predict", {
      method: "POST",
      body: JSON.stringify({ x }),
    }),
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
