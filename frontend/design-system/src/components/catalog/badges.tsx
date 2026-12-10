import { DsSurface, type DsSurfaceProps } from "../surface";

export type BadgesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Badges — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Badges(props: BadgesProps) {
  return <DsSurface component="badges" label="Badges" {...props} />;
}
