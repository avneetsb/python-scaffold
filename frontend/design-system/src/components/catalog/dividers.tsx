import { DsSurface, type DsSurfaceProps } from "../surface";

export type DividersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Dividers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Dividers(props: DividersProps) {
  return <DsSurface component="dividers" label="Dividers" {...props} />;
}
