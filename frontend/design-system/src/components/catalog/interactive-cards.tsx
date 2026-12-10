import { DsSurface, type DsSurfaceProps } from "../surface";

export type InteractiveCardsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Interactive cards — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function InteractiveCards(props: InteractiveCardsProps) {
  return <DsSurface component="interactive-cards" label="Interactive cards" {...props} />;
}
