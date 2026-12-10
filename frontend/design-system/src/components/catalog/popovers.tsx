import { DsSurface, type DsSurfaceProps } from "../surface";

export type PopoversProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Popovers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Popovers(props: PopoversProps) {
  return <DsSurface component="popovers" label="Popovers" {...props} />;
}
