import { DsSurface, type DsSurfaceProps } from "../surface";

export type RadioCardsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Radio cards — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RadioCards(props: RadioCardsProps) {
  return <DsSurface component="radio-cards" label="Radio cards" {...props} />;
}
