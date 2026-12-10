import { DsSurface, type DsSurfaceProps } from "../surface";

export type FloatingToolbarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Floating toolbars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function FloatingToolbars(props: FloatingToolbarsProps) {
  return <DsSurface component="floating-toolbars" label="Floating toolbars" {...props} />;
}
