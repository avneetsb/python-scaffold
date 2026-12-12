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
}

/** PricingCards: a plan with its price; a discount is applied to the price, never typed in separately (ADR-0014). */
export function PricingCards({
  plan = "Team",
  priceCents = 4000,
  discountPercent = 10,
  onChoose,
}: PricingCardsProps) {
  const finalCents = discountedCents(priceCents, discountPercent);
  return (
    <section aria-label={plan}>
      <h3>{plan}</h3>
      {finalCents !== priceCents ? <s>${(priceCents / 100).toFixed(2)}</s> : null}
      <p>${(finalCents / 100).toFixed(2)} / month</p>
      <button type="button" onClick={() => onChoose?.(plan)}>
        Choose {plan}
      </button>
    </section>
  );
}
