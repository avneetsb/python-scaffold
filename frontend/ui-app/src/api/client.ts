/**
 * Typed API client for the scaffold services.
 *
 * The UI is served same-origin through Traefik, so calls use relative URLs:
 * `/api/*` reaches example-service and `/ml/*` reaches ml-service. The helpers here
 * cover health polling; page-specific endpoints belong with the pages that use them.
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
    let detail = "";
    try {
      detail = await response.text();
    } catch {
      detail = "";
    }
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
