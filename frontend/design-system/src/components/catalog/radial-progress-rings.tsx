import { DsSurface, type DsSurfaceProps } from "../surface";

export type RadialProgressRingsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Radial progress rings — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RadialProgressRings(props: RadialProgressRingsProps) {
  return <DsSurface component="radial-progress-rings" label="Radial progress rings" {...props} />;
}
