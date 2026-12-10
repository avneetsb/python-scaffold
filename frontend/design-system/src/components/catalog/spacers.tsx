import { DsSurface, type DsSurfaceProps } from "../surface";

export type SpacersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Spacers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Spacers(props: SpacersProps) {
  return <DsSurface component="spacers" label="Spacers" {...props} />;
}
