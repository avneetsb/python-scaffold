import { DsSurface, type DsSurfaceProps } from "../surface";

export type CollapsibleSectionsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Collapsible sections — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CollapsibleSections(props: CollapsibleSectionsProps) {
  return <DsSurface component="collapsible-sections" label="Collapsible sections" {...props} />;
}
