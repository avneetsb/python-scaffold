import { DsSurface, type DsSurfaceProps } from "../surface";

export type PillsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Pills — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Pills(props: PillsProps) {
  return <DsSurface component="pills" label="Pills" {...props} />;
}
