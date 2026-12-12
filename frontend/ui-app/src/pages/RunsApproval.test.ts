/** pendingApproval: the step still waiting for an owner decision (scaffold-ogp.8.3.5). */
import { describe, expect, it } from "vitest";

import type { RunEvent } from "../api/useRunStream";
import { pendingApproval } from "./Runs";

function ev(id: number, type: string, payload: Record<string, unknown> = {}): RunEvent {
  return { id: String(id), type, data: { type, seq: id, payload } };
}

describe("pendingApproval", () => {
  it("is null when no approval was requested", () => {
    expect(pendingApproval([ev(1, "run.created")])).toBeNull();
  });

  it("returns the step of an approval request with no decision yet", () => {
    const events = [ev(1, "approval.requested", { step: "publish", reason: "ship it" })];
    expect(pendingApproval(events)).toEqual({ step: "publish", reason: "ship it" });
  });

  it("is null once that step has been decided", () => {
    const events = [
      ev(1, "approval.requested", { step: "publish", reason: "ship it" }),
      ev(2, "approval.decided", { step: "publish", approved: true }),
    ];
    expect(pendingApproval(events)).toBeNull();
  });
});
