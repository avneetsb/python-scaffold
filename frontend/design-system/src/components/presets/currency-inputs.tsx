import { useId, useState } from "react";

import { Input } from "../primitives";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "currency";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-currency-root] input { padding-inline: 12px; }",
);

export interface CurrencyInputsProps {
  label?: string;
  value?: number;
  defaultValue?: number;
  currency?: string;
  disabled?: boolean;
  onChange?: (amount: number) => void;
}

/** Formats an amount to two decimals with thousands separators, for the given ISO currency. */
export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

/**
 * CurrencyInputs (research currency-inputs.md): a text field with inputmode decimal (not
 * type number, which breaks localised grouping), the currency code kept visible in a hint
 * linked by aria-describedby, and a formatted display that is applied on blur. The amount
 * is reported as a number; storage in minor units is left to the caller.
 */
export function CurrencyInputs({
  label = "Amount",
  value,
  defaultValue = 0,
  currency = "USD",
  disabled = false,
  onChange,
}: CurrencyInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const amount = value ?? internal;
  const [text, setText] = useState(formatCurrency(amount, currency));
  const hintId = useId();

  return (
    <div data-currency-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <Input
        label={label}
        value={text}
        inputMode="decimal"
        disabled={disabled}
        aria-describedby={hintId}
        onChange={(event) => {
          const parsed = Number(event.target.value.replace(/[^0-9.-]/g, ""));
          const next = Number.isFinite(parsed) ? parsed : 0;
          setText(event.target.value);
          if (value === undefined) setInternal(next);
          onChange?.(next);
        }}
        onBlur={() => setText(formatCurrency(amount, currency))}
      />
      <p id={hintId} className="ds-text-xs">
        Amount in {currency}
      </p>
    </div>
  );
}
