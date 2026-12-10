import { DsSurface, type DsSurfaceProps } from "../surface";

export type CardsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Cards — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Cards(props: CardsProps) {
  return <DsSurface component="cards" label="Cards" {...props} />;
}
