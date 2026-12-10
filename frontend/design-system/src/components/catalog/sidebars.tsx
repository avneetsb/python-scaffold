import { DsSurface, type DsSurfaceProps } from "../surface";

export type SidebarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Sidebars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Sidebars(props: SidebarsProps) {
  return <DsSurface component="sidebars" label="Sidebars" {...props} />;
}
