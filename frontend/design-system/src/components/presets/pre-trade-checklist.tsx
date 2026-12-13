import { useState, type ReactNode } from "react";
import { compare, money, multiplyBps, subtract, type Money } from "../../finance/money";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export interface PreTradeCheck {
  id: string;
  label: string;
}

export interface RiskInputs {
  currency: string;
  /** Account equity in minor units of the currency. */
  accountMinor: number;
  /** Per-trade risk limit in basis points of the account (100 is 1%). */
  riskLimitBps: number;
  /** Whole shares or contracts. */
  quantity: number;
  entryMinor: number;
  stopMinor: number;
}

export interface RiskCheck {
  risk: Money;
  limit: Money;
  withinLimit: boolean;
}

/**
 * Risk of the order (quantity times the distance from entry to stop) against the account's per-trade limit. Exact in
 * minor units; the distance is taken as an absolute value, so a stop on either side is measured the same way. Pure.
 */
export function riskCheck(r: RiskInputs): RiskCheck {
  const distance = BigInt(r.entryMinor) - BigInt(r.stopMinor);
  const perUnit = distance < 0n ? -distance : distance;
  const risk = money(BigInt(r.quantity) * perUnit, r.currency);
  const limit = multiplyBps(money(r.accountMinor, r.currency), r.riskLimitBps);
  return { risk, limit, withinLimit: compare(risk, limit) <= 0 };
}

/** The one line the reader sees before placing the order. Pure. */
export function checklistVerdict(total: number, checked: number, withinLimit: boolean): string {
  if (total === 0) return "Not ready: no checks are set.";
  if (!withinLimit) return "Not ready: risk is over the limit.";
  const left = total - checked;
  if (left > 0) return `Not ready: ${left} ${left === 1 ? "check" : "checks"} left.`;
  return "Ready to place the order.";
}

const CONTAINER_NAME = "pre-trade-checklist";
const CONTAINER_CSS = [
  "[data-pre-trade-checklist-root] fieldset { display: grid; gap: var(--ds-space-2); margin: 0; padding: var(--ds-space-3); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); }",
  "[data-pre-trade-checklist-root] fieldset label { display: flex; align-items: center; gap: var(--ds-space-2); min-height: 44px; }",
  "[data-pre-trade-checklist-root] p { margin: var(--ds-space-2) 0; font-variant-numeric: tabular-nums; }",
  '[data-pre-trade-checklist-root] [data-state="invalid"] { color: var(--ds-color-danger-600); }',
  "[data-pre-trade-checklist-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-pre-trade-checklist-root] fieldset { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--ds-space-4); }",
  ),
].join("\n");

export interface PreTradeChecklistProps {
  items?: readonly PreTradeCheck[];
  currency?: string;
  accountMinor?: number;
  riskLimitBps?: number;
  quantity?: number;
  entryMinor?: number;
  stopMinor?: number;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/**
 * PreTradeChecklist: the checks to pass before an order is placed. The risk of the order is computed from its size and
 * stop, and must fit the per-trade limit; the verdict names what is still missing (ADR-0014).
 */
export function PreTradeChecklist({
  items = [
    { id: "plan", label: "Setup matches the plan" },
    { id: "stop", label: "Stop is set at the planned level" },
    { id: "session", label: "Market session is open" },
    { id: "size", label: "Size is in whole lots" },
  ],
  currency = "USD",
  accountMinor = 1000000,
  riskLimitBps = 100,
  quantity = 100,
  entryMinor = 1250,
  stopMinor = 1200,
  label = "Pre-trade checklist",
  disabled = false,
  loading = false,
  error,
}: PreTradeChecklistProps) {
  const [checkedIds, setCheckedIds] = useState<readonly string[]>([]);
  const risk = riskCheck({
    currency,
    accountMinor,
    riskLimitBps,
    quantity,
    entryMinor,
    stopMinor,
  });
  const checked = items.filter((item) => checkedIds.includes(item.id)).length;
  const verdict = checklistVerdict(items.length, checked, risk.withinLimit);

  function toggle(id: string) {
    setCheckedIds((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  }

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading checks…</p>;
  else {
    const overBy = risk.withinLimit
      ? ""
      : ` Over the limit by ${formatMoney(subtract(risk.risk, risk.limit))}.`;
    const riskLine = `Risk ${formatMoney(risk.risk)} of ${formatMoney(risk.limit)} limit (${formatBpsAsPercent(riskLimitBps)} of account).${overBy}`;
    content = (
      <>
        <p data-state={risk.withinLimit ? "valid" : "invalid"}>{riskLine}</p>
        {items.length === 0 ? (
          <p className="ds-surface__empty">No checks are set for this strategy.</p>
        ) : (
          <fieldset disabled={disabled}>
            <legend>Before you enter</legend>
            {items.map((item) => (
              <label key={item.id}>
                <input
                  type="checkbox"
                  checked={checkedIds.includes(item.id)}
                  disabled={disabled}
                  onChange={() => toggle(item.id)}
                />
                {item.label}
              </label>
            ))}
          </fieldset>
        )}
        <p role="status">{verdict}</p>
      </>
    );
  }
  return (
    <div
      data-pre-trade-checklist-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface
        component="pre-trade-checklist"
        label={label}
        aria-label={label}
        disabled={disabled}
      >
        {content}
      </DsSurface>
    </div>
  );
}
