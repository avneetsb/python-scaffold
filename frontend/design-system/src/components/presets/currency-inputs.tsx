import { useState } from "react";

import { Input } from "../primitives";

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

/** CurrencyInputs: a money amount that is shown formatted and reports a number (ADR-0014). */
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

  return (
    <Input
      label={label}
      value={text}
      inputMode="decimal"
      disabled={disabled}
      onChange={(event) => {
        const parsed = Number(event.target.value.replace(/[^0-9.-]/g, ""));
        const next = Number.isFinite(parsed) ? parsed : 0;
        setText(event.target.value);
        if (value === undefined) setInternal(next);
        onChange?.(next);
      }}
      onBlur={() => setText(formatCurrency(amount, currency))}
    />
  );
}
