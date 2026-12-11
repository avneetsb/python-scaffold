import { afterEach, describe, expect, it, vi } from "vitest";

import { api, mlApi } from "./client";

interface MockInit {
  ok?: boolean;
  status?: number;
  statusText?: string;
  text?: string;
}

function mockFetch(jsonBody: unknown, init?: MockInit) {
  return vi.fn(async (_url: string, _init?: RequestInit) => ({
    ok: init?.ok ?? true,
    status: init?.status ?? 200,
    statusText: init?.statusText ?? "OK",
    json: async () => jsonBody,
    text: async () => init?.text ?? "",
  }));
}

describe("api client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists items from /api/items", async () => {
    const fetchMock = mockFetch([
      { id: 1, name: "a", description: null, created_at: "", updated_at: "" },
    ]);
    vi.stubGlobal("fetch", fetchMock);
    const items = await api.listItems();
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/api/items");
    expect(items).toHaveLength(1);
    expect(items[0]?.name).toBe("a");
  });

  it("throws on non-ok responses", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({}, { ok: false, status: 503, statusText: "Unavailable", text: "queue down" }),
    );
    const error: unknown = await api.health().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toMatch(/503/);
  });

  it("posts a prediction to /ml/predict", async () => {
    const fetchMock = mockFetch({ x: 2, y_pred: 6, model_version: "1" });
    vi.stubGlobal("fetch", fetchMock);
    const res = await mlApi.predict(2);
    expect(res.y_pred).toBe(6);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/ml/predict");
  });
});
