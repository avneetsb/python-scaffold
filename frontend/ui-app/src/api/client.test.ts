import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "./client";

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

  it("throws on non-ok responses", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({}, { ok: false, status: 503, statusText: "Unavailable", text: "queue down" }),
    );
    const error: unknown = await api.health().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toMatch(/503/);
  });
});
