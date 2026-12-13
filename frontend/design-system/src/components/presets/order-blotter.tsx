import { useId, useState, type ReactNode } from "react";
import { leavesQty, TERMINAL_STATES, type OrderState } from "../../finance/orders";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "order-blotter";
const CONTAINER_CSS = [
  "[data-order-blotter-root] table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-order-blotter-root] th, [data-order-blotter-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: start; }",
  "[data-order-blotter-root] td:nth-child(n+3) { text-align: end; }",
  "[data-order-blotter-root] label { display: inline-flex; align-items: center; gap: var(--ds-space-2); min-height: 44px; }",
  "[data-order-blotter-root] input[type='checkbox'] { width: 44px; height: 44px; margin: 0; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-order-blotter-root] th, [data-order-blotter-root] td { padding: var(--ds-space-2) var(--ds-space-3); }",
  ),
].join("\n");

/** Labels follow FIX OrdStatus wording (research fin-live); "Canceled" is the US spelling used by FIX. */
const ORDER_STATE_LABEL: Readonly<Record<OrderState, string>> = {
  new: "New",
  accepted: "Accepted",
  partially_filled: "Partially filled",
  filled: "Filled",
  cancelled: "Canceled",
  rejected: "Rejected",
};

/** An order as the blotter receives it: quantities in whole lots, filled so far, and the current state. */
export interface BlotterOrder {
  readonly id: string;
  readonly side: "buy" | "sell";
  readonly orderQty: number;
  readonly cumQty: number;
  readonly state: OrderState;
}

export interface BlotterRow {
  readonly id: string;
  readonly side: "buy" | "sell";
  readonly orderQty: bigint;
  readonly cumQty: bigint;
  /** Open quantity; null when the fill is outside 0..orderQty, so no leaves figure is trusted. */
  readonly leavesQty: bigint | null;
  readonly state: OrderState;
  readonly open: boolean;
}

/**
 * Blotter rows for the orders, with the open-only filter applied. Leaves are order quantity less filled quantity
 * (exact bigint), and a fill outside 0..orderQty makes the row invalid rather than showing a negative leaves figure.
 * An order is open unless it is in a terminal state. Pure.
 */
export function blotterRows(orders: readonly BlotterOrder[], openOnly: boolean): BlotterRow[] {
  return orders
    .map((o) => {
      const orderQty = BigInt(o.orderQty);
      const cumQty = BigInt(o.cumQty);
      const valid = cumQty >= 0n && cumQty <= orderQty;
      return {
        id: o.id,
        side: o.side,
        orderQty,
        cumQty,
        leavesQty: valid ? leavesQty({ id: o.id, orderQty, cumQty, state: o.state }) : null,
        state: o.state,
        open: !TERMINAL_STATES.includes(o.state),
      };
    })
    .filter((r) => !openOnly || r.open);
}

const DEFAULT_ORDERS: readonly BlotterOrder[] = [
  { id: "A-1001", side: "buy", orderQty: 300, cumQty: 100, state: "partially_filled" },
  { id: "A-1002", side: "sell", orderQty: 50, cumQty: 50, state: "filled" },
  { id: "A-1003", side: "buy", orderQty: 100, cumQty: 0, state: "cancelled" },
];

export interface OrderBlotterProps {
  orders?: readonly BlotterOrder[];
  label?: string;
  /** Start with only open orders shown; the reader can change it. */
  openOnly?: boolean;
}

/**
 * OrderBlotter: every order with its state, quantities and open leaves. An open-only filter is a labeled checkbox,
 * and the count of shown orders is announced. Terminal orders stay in the list unless the filter hides them.
 */
export function OrderBlotter({
  orders = DEFAULT_ORDERS,
  label = "Order blotter",
  openOnly: initialOpenOnly = false,
}: OrderBlotterProps) {
  const [openOnly, setOpenOnly] = useState(initialOpenOnly);
  const filterId = useId();
  const rows = blotterRows(orders, openOnly);
  let content: ReactNode;
  if (orders.length === 0) content = <p className="ds-surface__empty">No orders.</p>;
  else if (rows.length === 0) content = <p className="ds-surface__empty">No open orders.</p>;
  else
    content = (
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Order</th>
            <th scope="col">Side</th>
            <th scope="col">Quantity</th>
            <th scope="col">Filled</th>
            <th scope="col">Leaves</th>
            <th scope="col">State</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} data-order-id={r.id} data-valid={r.leavesQty !== null}>
              <td>{r.id}</td>
              <td>{r.side === "buy" ? "Buy" : "Sell"}</td>
              <td>{r.orderQty.toString()}</td>
              <td>{r.cumQty.toString()}</td>
              <td>{r.leavesQty === null ? "n/a" : r.leavesQty.toString()}</td>
              <td>
                {r.leavesQty === null
                  ? "Invalid: fill outside the order quantity"
                  : ORDER_STATE_LABEL[r.state]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <div
      data-order-blotter-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="order-blotter" label={label} aria-label={label}>
        <label htmlFor={filterId}>
          <input
            id={filterId}
            type="checkbox"
            checked={openOnly}
            onChange={(e) => setOpenOnly(e.target.checked)}
          />
          Open orders only
        </label>
        <p role="status">
          Showing {rows.length} of {orders.length} orders.
        </p>
        {content}
      </DsSurface>
    </div>
  );
}
