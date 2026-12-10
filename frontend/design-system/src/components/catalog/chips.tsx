import { DsSurface, type DsSurfaceProps } from "../surface";

export type ChipsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Chips — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Chips(props: ChipsProps) {
  return <DsSurface component="chips" label="Chips" {...props} />;
}
