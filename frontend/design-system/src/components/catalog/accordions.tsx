import { DsSurface, type DsSurfaceProps } from "../surface";

export type AccordionsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Accordions — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Accordions(props: AccordionsProps) {
  return <DsSurface component="accordions" label="Accordions" {...props} />;
}
