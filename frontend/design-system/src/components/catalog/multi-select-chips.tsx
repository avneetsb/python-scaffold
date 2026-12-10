import { DsSurface, type DsSurfaceProps } from "../surface";

export type MultiSelectChipsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Multi-select chips — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MultiSelectChips(props: MultiSelectChipsProps) {
  return <DsSurface component="multi-select-chips" label="Multi-select chips" {...props} />;
}
