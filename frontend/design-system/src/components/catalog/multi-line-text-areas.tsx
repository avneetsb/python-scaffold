import { DsSurface, type DsSurfaceProps } from "../surface";

export type MultiLineTextAreasProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Multi-line text areas — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MultiLineTextAreas(props: MultiLineTextAreasProps) {
  return <DsSurface component="multi-line-text-areas" label="Multi-line text areas" {...props} />;
}
