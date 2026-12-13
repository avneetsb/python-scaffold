import { useId, useState, type ReactNode } from "react";
import { isValidQuantity, roundToTick } from "../../finance/instrument";
import { fromDecimalString, money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "order-ticket";
const CONTAINER_CSS = [
  "[data-order-ticket-root] form { display: grid; gap: var(--ds-space-3); }",
  "[data-order-ticket-root] fieldset { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); border: 0; margin: 0; padding: 0; }",
  "[data-order-ticket-root] label { display: inline-flex; align-items: center; gap: var(--ds-space-2); min-height: 44px; }",
  "[data-order-ticket-root] input[type='text'] { min-height: 44px; min-width: 0; width: 100%; box-sizing: border-box; padding-inline: var(--ds-space-2); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); font-variant-numeric: tabular-nums; }",
  "[data-order-ticket-root] input[type='radio'] { width: 44px; height: 44px; margin: 0; }",
  "[data-order-ticket-root] button { min-height: 44px; min-width: 44px; padding-inline: var(--ds-space-3); border-radius: var(--ds-radius-md); border: 1px solid var(--ds-border-strong); background: var(--ds-surface); color: var(--ds-text); font: inherit; }",
  "[data-order-ticket-root] button:disabled { color: var(--ds-text-muted); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-order-ticket-root] form { grid-template-columns: 1fr 1fr; } [data-order-ticket-root] .order-ticket__actions { display: flex; gap: var(--ds-space-3); }",
  ),
].join("\n");

export type OrderSide = "buy" | "sell";

export interface TicketInput {
  /** Whole lots as typed, for example "100". */
  readonly quantity: string;
  /** A decimal amount in the currency, for example "100.25". */
  readonly price: string;
  readonly lotSize: number;
  readonly tickSizeMinor: number;
  readonly currency: string;
  /** False when the instrument's session is closed at the moment of the check. */
  readonly sessionOpen: boolean;
}

export interface TicketCheck {
  readonly quantity: bigint | null;
  readonly priceMinor: bigint | null;
  readonly problems: readonly string[];
}

/**
 * Every problem with a limit ticket, in field order: quantity (whole lots), price (exact decimal, on the tick grid),
 * then session state. A ticket with no problems can be reviewed and sent. Checked before SEND is enabled, not after
 * the click (research fin-live, Ed Chen). Pure.
 */
export function validateTicket(input: TicketInput): TicketCheck {
  const problems: string[] = [];
  let quantity: bigint | null = null;
  const typed = input.quantity.trim();
  if (!/^\d+$/.test(typed)) {
    problems.push("Quantity must be a whole number");
  } else if (isValidQuantity(BigInt(typed), BigInt(input.lotSize))) {
    quantity = BigInt(typed);
  } else {
    problems.push(`Quantity must be a positive multiple of ${input.lotSize}`);
  }
  let priceMinor: bigint | null = null;
  try {
    const price = fromDecimalString(input.price, input.currency).minor;
    const tick = BigInt(input.tickSizeMinor);
    if (roundToTick(price, tick) === price) priceMinor = price;
    else problems.push(`Price must be a multiple of ${formatMoney(money(tick, input.currency))}`);
  } catch {
    problems.push(`Price must be a decimal amount in ${input.currency}`);
  }
  if (!input.sessionOpen) problems.push("The market is closed: the order cannot be sent");
  return { quantity, priceMinor, problems };
}

interface Reviewed {
  readonly side: OrderSide;
  readonly quantity: bigint;
  readonly priceMinor: bigint;
}

export interface OrderTicketProps {
  symbol?: string;
  lotSize?: number;
  tickSizeMinor?: number;
  currency?: string;
  sessionOpen?: boolean;
  defaultQuantity?: string;
  defaultPrice?: string;
  label?: string;
  /** Receives the reviewed order when the reader confirms. The ticket never sends on the first press. */
  onSubmit?: (order: { side: OrderSide; quantity: bigint; priceMinor: bigint }) => void;
}

/**
 * OrderTicket: a limit order entered, checked, then reviewed before it is sent. Every field is validated while it is
 * typed, so Review is disabled until the order is valid and each problem is listed in words. The review repeats the
 * side, quantity, price and notional (exact, minor units); Send is a second, deliberate press (research fin-live).
 */
export function OrderTicket({
  symbol = "ACME",
  lotSize = 100,
  tickSizeMinor = 5,
  currency = "USD",
  sessionOpen = true,
  defaultQuantity = "100",
  defaultPrice = "100.25",
  label = "Order ticket",
  onSubmit,
}: OrderTicketProps) {
  const [side, setSide] = useState<OrderSide>("buy");
  const [quantity, setQuantity] = useState(defaultQuantity);
  const [price, setPrice] = useState(defaultPrice);
  const [reviewed, setReviewed] = useState<Reviewed | null>(null);
  const [sent, setSent] = useState(false);
  const ids = useId();
  const quantityId = `${ids}-quantity`;
  const priceId = `${ids}-price`;
  const problemsId = `${ids}-problems`;

  const check = validateTicket({ quantity, price, lotSize, tickSizeMinor, currency, sessionOpen });
  const canReview =
    check.problems.length === 0 && check.quantity !== null && check.priceMinor !== null;

  const edit = (apply: () => void) => {
    apply();
    setReviewed(null);
    setSent(false);
  };

  let review: ReactNode = null;
  if (reviewed) {
    const notional = money(reviewed.quantity * reviewed.priceMinor, currency);
    const sideWord = reviewed.side === "buy" ? "Buy" : "Sell";
    review = (
      <p role="status">
        Review: {sideWord} {reviewed.quantity.toString()} {symbol} at{" "}
        {formatMoney(money(reviewed.priceMinor, currency))}, notional {formatMoney(notional)}.
      </p>
    );
  }

  return (
    <div
      data-order-ticket-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="order-ticket" label={label} aria-label={label}>
        <form onSubmit={(e) => e.preventDefault()}>
          <fieldset>
            <legend>Side</legend>
            <label>
              <input
                type="radio"
                name={`${ids}-side`}
                value="buy"
                checked={side === "buy"}
                onChange={() => edit(() => setSide("buy"))}
              />
              Buy
            </label>
            <label>
              <input
                type="radio"
                name={`${ids}-side`}
                value="sell"
                checked={side === "sell"}
                onChange={() => edit(() => setSide("sell"))}
              />
              Sell
            </label>
          </fieldset>
          <label htmlFor={quantityId}>Quantity (multiple of {lotSize})</label>
          <input
            id={quantityId}
            type="text"
            inputMode="numeric"
            value={quantity}
            aria-invalid={check.quantity === null}
            aria-describedby={check.problems.length > 0 ? problemsId : undefined}
            onChange={(e) => edit(() => setQuantity(e.target.value))}
          />
          <label htmlFor={priceId}>Limit price ({currency})</label>
          <input
            id={priceId}
            type="text"
            inputMode="decimal"
            value={price}
            aria-invalid={check.priceMinor === null}
            aria-describedby={check.problems.length > 0 ? problemsId : undefined}
            onChange={(e) => edit(() => setPrice(e.target.value))}
          />
          {check.problems.length > 0 ? (
            <ul id={problemsId} className="ds-surface__empty">
              {check.problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          ) : null}
          <div className="order-ticket__actions">
            <button
              type="button"
              disabled={!canReview}
              onClick={() => {
                if (check.quantity === null || check.priceMinor === null) return;
                setReviewed({ side, quantity: check.quantity, priceMinor: check.priceMinor });
                setSent(false);
              }}
            >
              Review order
            </button>
            {reviewed ? (
              <button
                type="button"
                onClick={() => {
                  onSubmit?.(reviewed);
                  setReviewed(null);
                  setSent(true);
                }}
              >
                Send order
              </button>
            ) : null}
          </div>
          {review}
          {sent ? <p role="status">Order sent.</p> : null}
        </form>
      </DsSurface>
    </div>
  );
}
