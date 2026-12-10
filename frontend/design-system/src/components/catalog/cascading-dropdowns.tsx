import { DsSurface, type DsSurfaceProps } from "../surface";

export type CascadingDropdownsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Cascading dropdowns — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CascadingDropdowns(props: CascadingDropdownsProps) {
  return <DsSurface component="cascading-dropdowns" label="Cascading dropdowns" {...props} />;
}
