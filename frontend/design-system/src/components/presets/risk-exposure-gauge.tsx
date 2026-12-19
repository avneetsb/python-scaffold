import { money } from "../../finance/money";
import { roundDiv } from "../../finance/pnl";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "risk-exposure-gauge";
const CONTAINER_CSS = [
  "[data-risk-exposure-gauge-root] [role='meter'] { position: relative; min-height: 44px; border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-full); background: var(--ds-surface-sunken); overflow: hidden; }",
  "[data-risk-exposure-gauge-root] .risk-exposure-gauge__fill { position: absolute; inset-block: 0; inset-inline-start: 0; background: var(--ds-color-brand-600); }",
  "[data-risk-exposure-gauge-root] p { margin: var(--ds-space-2) 0 0; font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-risk-exposure-gauge-root] [role='meter'] { min-height: 48px; }",
  ),
].join("\n");

/** Utilization at or above this share of the limit is a warning (80%, basis points). */
const WARNING_BPS = 8000n;
/** Above this share the limit is breached (100%, basis points). */
const BREACH_BPS = 10000n;

export type ExposureStatus = "no-limit" | "ok" | "warning" | "breach";

export interface ExposureReading {
  readonly status: ExposureStatus;
  /** Exposure as basis points of the limit, half away from zero; null when there is no limit. */
  readonly utilizationBps: bigint | null;
  /** How far exposure is above the limit, in minor units; zero unless breached. */
  readonly excessMinor: bigint;
}

/**
 * Classify exposure against a limit in minor units: no limit, within limit, near it (80% or more), or breached (over
 * 100%). Utilization is exact integer arithmetic on basis points. Pure.
 */
export function exposureReading(exposureMinor: number, limitMinor: number): ExposureReading {
  const exposure = BigInt(exposureMinor);
  const limit = BigInt(limitMinor);
  if (limit <= 0n) return { status: "no-limit", utilizationBps: null, excessMinor: 0n };
  const utilizationBps = roundDiv(exposure * 10000n, limit);
  let status: ExposureStatus = "ok";
  if (utilizationBps > BREACH_BPS) status = "breach";
  else if (utilizationBps >= WARNING_BPS) status = "warning";
  const excessMinor = status === "breach" ? exposure - limit : 0n;
  return { status, utilizationBps, excessMinor };
}

const STATUS_WORDS: Readonly<Record<ExposureStatus, string>> = {
  "no-limit": "no limit set",
  ok: "within limit",
  warning: "near limit",
  breach: "limit breached",
};

export interface RiskExposureGaugeProps {
  exposureMinor?: number;
  limitMinor?: number;
  currency?: string;
  label?: string;
}

/**
 * RiskExposureGauge: exposure as a share of its limit, on a meter with a text reading. The status is written in words
 * (within, near, breached), and a breach states the excess in currency, so the gauge does not rely on color. Without a
 * limit it says so instead of showing a share.
 */
export function RiskExposureGauge({
  exposureMinor = 62000,
  limitMinor = 100000,
  currency = "USD",
  label = "Risk exposure",
}: RiskExposureGaugeProps) {
  const reading = exposureReading(exposureMinor, limitMinor);
  const limitText = formatMoney(money(limitMinor, currency));
  let text: string;
  if (reading.utilizationBps === null) {
    text = "No limit set";
  } else if (reading.status === "breach") {
    text = `${formatBpsAsPercent(Number(reading.utilizationBps))} of the ${limitText} limit: limit breached by ${formatMoney(money(reading.excessMinor, currency))}`;
  } else {
    text = `${formatBpsAsPercent(Number(reading.utilizationBps))} of the ${limitText} limit: ${STATUS_WORDS[reading.status]}`;
  }
  const percent =
    reading.utilizationBps === null ? 0 : Math.min(100, Number(reading.utilizationBps) / 100);
  return (
    <div
      data-risk-exposure-gauge-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="risk-exposure-gauge" label={label} aria-label={label}>
        <div
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={text}
          data-status={reading.status}
        >
          <div className="risk-exposure-gauge__fill" style={{ width: `${percent}%` }} />
        </div>
        <p>{text}</p>
      </DsSurface>
    </div>
  );
}
