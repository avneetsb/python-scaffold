import { describe, expect, it } from "vitest";
import { INITIAL_SEQ, backoffMs, coalesce, onSequence } from "./feed";

describe("sequence tracking", () => {
  it("accepts the first message and then the next consecutive one", () => {
    const first = onSequence(INITIAL_SEQ, 5);
    expect(first.kind).toBe("accept");
    const second = onSequence(first.state, 6);
    expect(second.kind).toBe("accept");
    expect(second.state.last).toBe(6);
  });

  it("drops a duplicate and a sequence older than the last accepted", () => {
    const state = { last: 6 };
    expect(onSequence(state, 6).kind).toBe("duplicate");
    expect(onSequence(state, 4).kind).toBe("duplicate");
  });

  it("reports the missing range 7 to 8 when 9 arrives after 6", () => {
    const r = onSequence({ last: 6 }, 9);
    expect(r).toEqual({ kind: "gap", missingFrom: 7, missingTo: 8, state: { last: 9 } });
  });

  it("rejects a sequence number that is not a positive integer", () => {
    expect(() => onSequence(INITIAL_SEQ, 0)).toThrow();
    expect(() => onSequence(INITIAL_SEQ, 1.5)).toThrow();
  });
});

describe("backoffMs (deterministic, capped)", () => {
  it("doubles from the base: 100, 200, 400, 800", () => {
    expect(backoffMs(0, 100, 1000)).toBe(100);
    expect(backoffMs(1, 100, 1000)).toBe(200);
    expect(backoffMs(2, 100, 1000)).toBe(400);
    expect(backoffMs(3, 100, 1000)).toBe(800);
  });

  it("caps at the ceiling: attempt 4 would be 1600 and is 1000", () => {
    expect(backoffMs(4, 100, 1000)).toBe(1000);
  });

  it("stays at the cap for very large attempts without overflow", () => {
    expect(backoffMs(60, 100, 1000)).toBe(1000);
  });

  it("rejects a negative attempt or a non-positive base", () => {
    expect(() => backoffMs(-1, 100, 1000)).toThrow();
    expect(() => backoffMs(0, 0, 1000)).toThrow();
  });
});

describe("coalesce (latest value per key, first-arrival order)", () => {
  it("keeps the latest value for each key and the first position of each key", () => {
    const out = coalesce([
      { key: "a", value: 1 },
      { key: "b", value: 2 },
      { key: "a", value: 3 },
      { key: "c", value: 4 },
      { key: "b", value: 5 },
    ]);
    expect(out).toEqual([
      { key: "a", value: 3 },
      { key: "b", value: 5 },
      { key: "c", value: 4 },
    ]);
  });

  it("returns an empty list for no updates", () => {
    expect(coalesce([])).toEqual([]);
  });
});
