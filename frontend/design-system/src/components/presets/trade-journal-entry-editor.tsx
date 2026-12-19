import { useState, type FormEvent, type ReactNode } from "react";
import { isValidQuantity, roundToTick } from "../../finance/instrument";
import { fromDecimalString, money, toDecimalString, type Money } from "../../finance/money";
import { FormField } from "../kernels/form-field";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export type TradeSide = "buy" | "sell";
export type EmotionTag = "calm" | "confident" | "anxious" | "greedy" | "bored" | "revenge";

/** The fixed state tags a trade can carry (research trade-journal-entry-editor.md). */
export const emotionTags: readonly EmotionTag[] = [
  "calm",
  "confident",
  "anxious",
  "greedy",
  "bored",
  "revenge",
];

export interface TradeDraft {
  symbol: string;
  side: TradeSide;
  /** Whole lots, as typed. */
  quantity: string;
  /** Decimal price in the currency, as typed. */
  price: string;
  setup: string;
  emotion: EmotionTag | "";
  /** Emotional intensity from 1 to 5. */
  intensity: number;
  trigger: string;
}

export const emptyTradeDraft: TradeDraft = {
  symbol: "",
  side: "buy",
  quantity: "",
  price: "",
  setup: "",
  emotion: "",
  intensity: 3,
  trigger: "",
};

const defaultTradeDraft: TradeDraft = {
  symbol: "ACME",
  side: "buy",
  quantity: "100",
  price: "12.34",
  setup: "Breakout",
  emotion: "calm",
  intensity: 2,
  trigger: "Close above prior high",
};

/** Instrument rules the entry is checked against: currency, lot size and tick size in minor units. */
export interface TradeRules {
  currency: string;
  lotSize: number;
  tickSizeMinor: number;
}

export type TradeDraftErrors = Partial<Record<"symbol" | "quantity" | "price", string>>;

function priceMinorOf(text: string, currency: string): bigint | undefined {
  try {
    return fromDecimalString(text, currency).minor;
  } catch {
    return undefined;
  }
}

/**
 * Required fields only (symbol, quantity, price). Quantity is a whole number of lots; the price is an exact decimal,
 * above zero, on the tick grid. Pure: returns an error per field that failed, nothing else.
 */
export function validateTradeDraft(draft: TradeDraft, rules: TradeRules): TradeDraftErrors {
  const errors: TradeDraftErrors = {};
  if (draft.symbol.trim() === "") errors.symbol = "Enter a symbol.";
  const quantity = draft.quantity.trim();
  if (!/^\d+$/.test(quantity)) errors.quantity = "Enter a whole number of lots.";
  else if (!isValidQuantity(BigInt(quantity), BigInt(rules.lotSize)))
    errors.quantity = `Quantity must be a multiple of ${rules.lotSize}.`;
  if (draft.price.trim() === "") errors.price = "Enter a price.";
  else {
    const minor = priceMinorOf(draft.price, rules.currency);
    if (minor === undefined) errors.price = `Enter a decimal price in ${rules.currency}.`;
    else if (minor <= 0n) errors.price = "Price must be above zero.";
    else if (roundToTick(minor, BigInt(rules.tickSizeMinor)) !== minor)
      errors.price = `Price must be a multiple of ${toDecimalString(money(rules.tickSizeMinor, rules.currency))}.`;
  }
  return errors;
}

/** Notional value of the trade (quantity times price), exact in minor units. Call only on a valid draft. */
export function notional(draft: TradeDraft, currency: string): Money {
  const priceMinor = fromDecimalString(draft.price, currency).minor;
  return money(BigInt(draft.quantity.trim()) * priceMinor, currency);
}

const CONTAINER_NAME = "trade-journal-entry-editor";
const CONTAINER_CSS = [
  "[data-trade-journal-entry-editor-root] form { display: grid; gap: var(--ds-space-3); }",
  "[data-trade-journal-entry-editor-root] input, [data-trade-journal-entry-editor-root] select, [data-trade-journal-entry-editor-root] textarea { box-sizing: border-box; min-width: 0; width: 100%; min-height: 44px; padding-inline: var(--ds-space-2); font: inherit; color: var(--ds-text); background: var(--ds-surface); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-trade-journal-entry-editor-root] button { min-height: 44px; padding-inline: var(--ds-space-4); font: inherit; font-weight: var(--ds-weight-semibold); color: var(--ds-color-neutral-0); background: var(--ds-color-brand-600); border: 0; border-radius: var(--ds-radius-md); cursor: pointer; }",
  "[data-trade-journal-entry-editor-root] button:disabled { cursor: not-allowed; opacity: 0.6; }",
  '[data-trade-journal-entry-editor-root] [role="alert"] { color: var(--ds-color-danger-600); }',
  "[data-trade-journal-entry-editor-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    '[data-trade-journal-entry-editor-root] form { grid-template-columns: 1fr 1fr; column-gap: var(--ds-space-4); } [data-trade-journal-entry-editor-root] button, [data-trade-journal-entry-editor-root] [data-notional], [data-trade-journal-entry-editor-root] [role="status"] { grid-column: 1 / -1; justify-self: start; }',
  ),
].join("\n");

export interface TradeJournalEntryEditorProps {
  /** Starting values; the reader edits them. Changing the prop later does not reset the form. */
  initial?: TradeDraft;
  currency?: string;
  lotSize?: number;
  tickSizeMinor?: number;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  /** Called with the draft when Save is pressed and every required field passes. */
  onSave?: (draft: TradeDraft) => void;
}

/**
 * TradeJournalEntryEditor: one trade's core fields (symbol, side, quantity, price) are required; setup, emotion,
 * intensity and trigger are optional. The notional value is shown exactly once the draft is valid (ADR-0014).
 */
export function TradeJournalEntryEditor({
  initial = defaultTradeDraft,
  currency = "USD",
  lotSize = 1,
  tickSizeMinor = 1,
  label = "Trade journal entry",
  disabled = false,
  loading = false,
  error,
  onSave,
}: TradeJournalEntryEditorProps) {
  const [draft, setDraft] = useState<TradeDraft>(initial);
  const [errors, setErrors] = useState<TradeDraftErrors>({});
  const [saved, setSaved] = useState(false);
  const rules: TradeRules = { currency, lotSize, tickSizeMinor };

  function update<K extends keyof TradeDraft>(key: K, value: TradeDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateTradeDraft(draft, rules);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSaved(false);
      return;
    }
    setSaved(true);
    onSave?.(draft);
  }

  const live = validateTradeDraft(draft, rules);
  const notionalText =
    Object.keys(live).length === 0
      ? `Notional: ${formatMoney(notional(draft, currency))}`
      : "Notional: enter a valid quantity and price.";

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading trade…</p>;
  else
    content = (
      <form onSubmit={submit} noValidate>
        <FormField label="Symbol" error={errors.symbol}>
          <input
            type="text"
            value={draft.symbol}
            disabled={disabled}
            onChange={(e) => update("symbol", e.target.value)}
          />
        </FormField>
        <FormField label="Side">
          <select
            value={draft.side}
            disabled={disabled}
            onChange={(e) => update("side", e.target.value as TradeSide)}
          >
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>
        </FormField>
        <FormField
          label="Quantity"
          description={`Whole lots of ${lotSize}.`}
          error={errors.quantity}
        >
          <input
            type="text"
            inputMode="numeric"
            value={draft.quantity}
            disabled={disabled}
            onChange={(e) => update("quantity", e.target.value)}
          />
        </FormField>
        <FormField
          label="Entry price"
          description={`In ${currency}, on the tick grid.`}
          error={errors.price}
        >
          <input
            type="text"
            inputMode="decimal"
            value={draft.price}
            disabled={disabled}
            onChange={(e) => update("price", e.target.value)}
          />
        </FormField>
        <FormField label="Setup">
          <input
            type="text"
            value={draft.setup}
            disabled={disabled}
            onChange={(e) => update("setup", e.target.value)}
          />
        </FormField>
        <FormField label="Emotion">
          <select
            value={draft.emotion}
            disabled={disabled}
            onChange={(e) => update("emotion", e.target.value as EmotionTag | "")}
          >
            <option value="">No tag</option>
            {emotionTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Intensity">
          <select
            value={draft.intensity}
            disabled={disabled}
            onChange={(e) => update("intensity", Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Trigger">
          <input
            type="text"
            value={draft.trigger}
            disabled={disabled}
            onChange={(e) => update("trigger", e.target.value)}
          />
        </FormField>
        <p data-notional="">{notionalText}</p>
        <button type="submit" disabled={disabled}>
          Save entry
        </button>
        {saved ? <p role="status">Entry saved.</p> : null}
      </form>
    );
  return (
    <div
      data-trade-journal-entry-editor-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface
        component="trade-journal-entry-editor"
        label={label}
        aria-label={label}
        disabled={disabled}
      >
        {content}
      </DsSurface>
    </div>
  );
}
