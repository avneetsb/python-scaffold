import { DsSurface, type DsSurfaceProps } from "../surface";

export type ModalsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Modals — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Modals(props: ModalsProps) {
  return <DsSurface component="modals" label="Modals" {...props} />;
}
