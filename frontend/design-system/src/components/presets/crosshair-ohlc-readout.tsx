import { useState, type KeyboardEvent } from "react";
import { money, toDecimalString } from "../../finance/money";
import { roundDiv } from "../../finance/pnl";
import { validBars, decimal, type LiveBar } from "../chart-plot";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "crosshair-ohlc-readout";
const CONTAINER_CSS = [
  "[data-crosshair-root] [role='slider'] { min-height: 44px; outline-offset: 2px; }",
  "[data-crosshair-root] [role='slider']:focus-visible { outline: 2px solid var(--ds-color-brand-600); }",
  "[data-crosshair-root] dl { display: flex; flex-wrap: wrap; gap: var(--ds-space-2) var(--ds-space-4); margin: 0; }",
  "[data-crosshair-root] dl > div { display: grid; gap: var(--ds-space-1); min-width: 7rem; }",
  "[data-crosshair-root] dt { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-crosshair-root] dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: var(--ds-weight-semibold); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-crosshair-root] dl { gap: var(--ds-space-3) var(--ds-space-6); }",
  ),
].join("\n");

/**
 * Change from the previous close as "+1.00 (+1%)": exact in minor units, and in basis points of the previous close
 * rounded half away from zero. "n/a" for the first bar, or when the previous close is not positive. Pure.
 */
export function changeText(bar: LiveBar, previous: LiveBar | undefined, currency: string): string {
  if (!previous || previous.close <= 0) return "n/a";
  const change = BigInt(bar.close - previous.close);
  const magnitude = change < 0n ? -change : change;
  const bps = roundDiv(magnitude * 10000n, BigInt(previous.close));
  const signedBps = change < 0n ? -bps : bps;
  const sign = change > 0n ? "+" : "";
  return `${sign}${toDecimalString(money(change, currency))} (${sign}${formatBpsAsPercent(Number(signedBps))})`;
}

/** The figures under the crosshair in words, used as the slider's value text. */
export function readoutText(bar: LiveBar, previous: LiveBar | undefined, currency: string): string {
  return `${bar.label}: open ${decimal(bar.open, currency)}, high ${decimal(bar.high, currency)}, low ${decimal(bar.low, currency)}, close ${decimal(bar.close, currency)}, change ${changeText(bar, previous, currency)}, volume ${bar.volume}`;
}

export interface CrosshairOHLCReadoutProps {
  bars?: readonly LiveBar[];
  /** Index of the bar under the crosshair when the readout first renders. Defaults to the last bar. */
  defaultIndex?: number;
  currency?: string;
  label?: string;
  onIndexChange?: (index: number) => void;
}

/**
 * CrosshairOHLCReadout: the open, high, low, close, change and volume of one bar. It is a slider over the bars:
 * Right and Up move to the next bar, Left and Down to the previous, Home to the first and End to the last. The value
 * text names the bar and gives its exact figures. Change is exact in minor units and in basis points of the previous
 * close (research crosshair-ohlc-readout.md).
 */
export function CrosshairOHLCReadout({
  bars = [],
  defaultIndex,
  currency = "USD",
  label = "Crosshair readout",
  onIndexChange,
}: CrosshairOHLCReadoutProps) {
  const { valid } = validBars(bars);
  const [selected, setSelected] = useState<number | undefined>(defaultIndex);
  const last = valid.length - 1;
  const index = Math.min(Math.max(selected ?? last, 0), Math.max(last, 0));
  const bar = valid[index];

  const move = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), last);
    setSelected(clamped);
    onIndexChange?.(clamped);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      Home: 0,
      End: last,
    };
    const next = keys[event.key];
    if (next === undefined || last < 0) return;
    event.preventDefault();
    move(next);
  };

  return (
    <div
      data-crosshair-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="crosshair-ohlc-readout" label={label} aria-label={label}>
        {bar ? (
          <div
            role="slider"
            tabIndex={0}
            aria-label={`${label}: bar`}
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={index}
            aria-valuetext={readoutText(bar, valid[index - 1], currency)}
            onKeyDown={onKeyDown}
          >
            <dl>
              <div>
                <dt>Time</dt>
                <dd>{bar.label}</dd>
              </div>
              <div>
                <dt>Open</dt>
                <dd>{formatMoney(money(bar.open, currency))}</dd>
              </div>
              <div>
                <dt>High</dt>
                <dd>{formatMoney(money(bar.high, currency))}</dd>
              </div>
              <div>
                <dt>Low</dt>
                <dd>{formatMoney(money(bar.low, currency))}</dd>
              </div>
              <div>
                <dt>Close</dt>
                <dd>{formatMoney(money(bar.close, currency))}</dd>
              </div>
              <div>
                <dt>Change</dt>
                <dd>{changeText(bar, valid[index - 1], currency)}</dd>
              </div>
              <div>
                <dt>Volume</dt>
                <dd>{bar.volume}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="ds-surface__empty">No bar under the crosshair.</p>
        )}
      </DsSurface>
    </div>
  );
}
