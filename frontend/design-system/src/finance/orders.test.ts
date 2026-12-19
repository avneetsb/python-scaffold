import { describe, expect, it } from "vitest";
import { applyEvent, leavesQty, newOrder } from "./orders";

describe("order lifecycle (exact)", () => {
  it("new, accepted, partially filled 40, filled with the remaining 60", () => {
    let o = newOrder("o1", 100n);
    expect(o.state).toBe("new");
    o = applyEvent(o, { type: "accept" });
    expect(o.state).toBe("accepted");
    o = applyEvent(o, { type: "fill", qty: 40n });
    expect(o.state).toBe("partially_filled");
    expect(o.cumQty).toBe(40n);
    expect(leavesQty(o)).toBe(60n);
    o = applyEvent(o, { type: "fill", qty: 60n });
    expect(o.state).toBe("filled");
    expect(o.cumQty).toBe(100n);
    expect(leavesQty(o)).toBe(0n);
  });

  it("a new order can be rejected, and then accepts nothing", () => {
    const o = applyEvent(newOrder("o2", 10n), { type: "reject" });
    expect(o.state).toBe("rejected");
    expect(() => applyEvent(o, { type: "accept" })).toThrow();
  });

  it("a working order can be cancelled, keeping its partial fill", () => {
    let o = applyEvent(newOrder("o3", 100n), { type: "accept" });
    o = applyEvent(o, { type: "fill", qty: 25n });
    o = applyEvent(o, { type: "cancel" });
    expect(o.state).toBe("cancelled");
    expect(o.cumQty).toBe(25n);
  });

  it("a new order can be cancelled before acceptance", () => {
    expect(applyEvent(newOrder("o4", 5n), { type: "cancel" }).state).toBe("cancelled");
  });
});

describe("illegal transitions are rejected", () => {
  it("cannot fill before acceptance", () => {
    expect(() => applyEvent(newOrder("o5", 10n), { type: "fill", qty: 1n })).toThrow();
  });

  it("cannot accept twice", () => {
    const o = applyEvent(newOrder("o6", 10n), { type: "accept" });
    expect(() => applyEvent(o, { type: "accept" })).toThrow();
  });

  it("cannot overfill: 101 on a 100-lot order throws", () => {
    const o = applyEvent(newOrder("o7", 100n), { type: "accept" });
    expect(() => applyEvent(o, { type: "fill", qty: 101n })).toThrow();
  });

  it("a fill quantity must be positive", () => {
    const o = applyEvent(newOrder("o8", 100n), { type: "accept" });
    expect(() => applyEvent(o, { type: "fill", qty: 0n })).toThrow();
  });

  it("terminal states accept no further events", () => {
    const filled = applyEvent(applyEvent(newOrder("o9", 10n), { type: "accept" }), {
      type: "fill",
      qty: 10n,
    });
    expect(() => applyEvent(filled, { type: "cancel" })).toThrow();
    const cancelled = applyEvent(newOrder("o10", 10n), { type: "cancel" });
    expect(() => applyEvent(cancelled, { type: "accept" })).toThrow();
  });

  it("an order quantity must be positive", () => {
    expect(() => newOrder("o11", 0n)).toThrow();
  });
});
