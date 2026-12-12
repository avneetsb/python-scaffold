/** workflowApi: run calls go through the /workflows route with the generated body shapes (scaffold-ogp.8.3.5). */
import { afterEach, describe, expect, it, vi } from "vitest";

import { workflowApi } from "./client";

afterEach(() => {
  vi.unstubAllGlobals();
});

function okJson(body: unknown) {
  return vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

describe("workflowApi", () => {
  it("starts a run with CreateRunBody on /workflows/runs", async () => {
    const fetchMock = okJson({ run_id: "r-1", workflow: "release", status: "running" });
    vi.stubGlobal("fetch", fetchMock);
    const run = await workflowApi.startRun("r-1", "release");
    expect(run.status).toBe("running");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/workflows/runs");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ run_id: "r-1", workflow: "release" });
  });

  it("decides with ApproveBody on the approve route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    await workflowApi.decide("r-1", "publish", true);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/workflows/runs/r-1/approve");
    expect(JSON.parse(String(init.body))).toEqual({
      actor: "owner",
      approved: true,
      step: "publish",
    });
  });

  it("points the live stream at the events route", () => {
    expect(workflowApi.streamUrl("r-1")).toBe("/workflows/runs/r-1/events");
  });
});
