import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "pricing";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-pricing-root] section { padding: var(--ds-space-5); }",
);

/** Price after a percentage discount, in whole cents, rounded half up; the discount is clamped to 0 to 100. */
export function discountedCents(priceCents: number, discountPercent: number): number {
  const p = Number.isFinite(priceCents) ? Math.max(0, Math.round(priceCents)) : 0;
  const d = Number.isFinite(discountPercent) ? Math.min(100, Math.max(0, discountPercent)) : 0;
  return Math.round((p * (100 - d)) / 100);
}

export interface PricingCardsProps {
  plan?: string;
  priceCents?: number;
  discountPercent?: number;
  onChoose?: (plan: string) => void;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/** PricingCards: a plan with its price; a discount is applied to the price, never typed in separately (ADR-0014). */
export function PricingCards({
  plan = "Team",
  priceCents = 4000,
  discountPercent = 10,
  onChoose,
  disabled = false,
  loading = false,
  error,
}: PricingCardsProps) {
  const finalCents = discountedCents(priceCents, discountPercent);
  let content: React.ReactNode;
  if (loading) content = <p role="status">Loading price…</p>;
  else if (error) content = <p role="alert">{error}</p>;
  else
    content = (
      <>
        {finalCents !== priceCents ? <s>${(priceCents / 100).toFixed(2)}</s> : null}
        <p>${(finalCents / 100).toFixed(2)} / month</p>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChoose?.(plan)}
          style={{ minHeight: "44px", minWidth: "44px" }}
        >
          Choose {plan}
        </button>
      </>
    );

  return (
    <div data-pricing-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <section
        aria-label={plan.trim() === "" ? "Plan" : plan}
        aria-busy={loading}
        className="ds-card"
        style={{ color: "var(--ds-text)" }}
      >
        <h3>{plan.trim() === "" ? "No plan selected" : plan}</h3>
        {content}
      </section>
    </div>
  );
}
