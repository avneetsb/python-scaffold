/**
 * Order state machine: new, accepted, partially filled, filled, cancelled, rejected.
 *
 * Pure TypeScript, no React. `applyEvent` is a reducer: it returns a new Order
 * and throws on any illegal transition, so an invalid order flow cannot be
 * stored silently. Quantities are integer lots (bigint). Filled quantity can
 * never exceed the order quantity. Terminal states (filled, cancelled,
 * rejected) accept no further events.
 */

export type OrderState =
  "new" | "accepted" | "partially_filled" | "filled" | "cancelled" | "rejected";

export type OrderEvent =
  | { readonly type: "accept" }
  | { readonly type: "reject" }
  | { readonly type: "fill"; readonly qty: bigint }
  | { readonly type: "cancel" };

export interface Order {
  readonly id: string;
  readonly orderQty: bigint; // > 0
  readonly cumQty: bigint; // filled so far, 0..orderQty
  readonly state: OrderState;
}

export const TERMINAL_STATES: readonly OrderState[] = ["filled", "cancelled", "rejected"];

export function newOrder(id: string, orderQty: bigint): Order {
  if (orderQty <= 0n) throw new Error(`Order quantity must be positive: ${orderQty}`);
  return { id, orderQty, cumQty: 0n, state: "new" };
}

export function leavesQty(o: Order): bigint {
  return o.orderQty - o.cumQty;
}

function illegal(o: Order, e: OrderEvent): never {
  throw new Error(`Illegal transition: ${o.state} on ${e.type}`);
}

/** Apply one event. Returns the next order, or throws on an illegal transition. Pure. */
export function applyEvent(o: Order, e: OrderEvent): Order {
  if (TERMINAL_STATES.includes(o.state)) illegal(o, e);
  switch (e.type) {
    case "accept":
      if (o.state !== "new") illegal(o, e);
      return { ...o, state: "accepted" };
    case "reject":
      if (o.state !== "new") illegal(o, e);
      return { ...o, state: "rejected" };
    case "cancel":
      return { ...o, state: "cancelled" };
    case "fill": {
      if (o.state !== "accepted" && o.state !== "partially_filled") illegal(o, e);
      if (e.qty <= 0n) throw new Error(`Fill quantity must be positive: ${e.qty}`);
      const cum = o.cumQty + e.qty;
      if (cum > o.orderQty) throw new Error(`Fill exceeds order quantity: ${cum} > ${o.orderQty}`);
      return { ...o, cumQty: cum, state: cum === o.orderQty ? "filled" : "partially_filled" };
    }
    default:
      throw new Error(`Unknown order event: ${(e as { type: string }).type}`);
  }
}
