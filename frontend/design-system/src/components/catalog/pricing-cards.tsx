import { DsSurface, type DsSurfaceProps } from "../surface";

export type PricingCardsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Pricing cards — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function PricingCards(props: PricingCardsProps) {
  return <DsSurface component="pricing-cards" label="Pricing cards" {...props} />;
}
