/**
 * Typed API client for the scaffold services.
 *
 * The UI is served same-origin through Traefik, so calls use relative URLs:
 * `/api/*` reaches example-service and `/ml/*` reaches ml-service. (Bead 6.4
 * names scaffold-http, which is Python-only; this is the TS equivalent.)
 * Page-exclusive endpoint helpers were removed with the sample pages
 * (scaffold-7xi.9.9); what remains is health polling.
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
