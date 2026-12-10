import { DsSurface, type DsSurfaceProps } from "../surface";

export type MultiSelectDropdownsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Multi-select dropdowns — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MultiSelectDropdowns(props: MultiSelectDropdownsProps) {
  return <DsSurface component="multi-select-dropdowns" label="Multi-select dropdowns" {...props} />;
}
