import { DsSurface, type DsSurfaceProps } from "../surface";

export type TagInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Tag inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function TagInputs(props: TagInputsProps) {
  return <DsSurface component="tag-inputs" label="Tag inputs" {...props} />;
}
