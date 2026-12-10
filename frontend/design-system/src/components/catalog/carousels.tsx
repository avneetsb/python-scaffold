import { DsSurface, type DsSurfaceProps } from "../surface";

export type CarouselsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Carousels — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Carousels(props: CarouselsProps) {
  return <DsSurface component="carousels" label="Carousels" {...props} />;
}
