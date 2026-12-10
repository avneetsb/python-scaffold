import { DsSurface, type DsSurfaceProps } from "../surface";

export type FlexboxContainersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Flexbox containers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function FlexboxContainers(props: FlexboxContainersProps) {
  return <DsSurface component="flexbox-containers" label="Flexbox containers" {...props} />;
}
