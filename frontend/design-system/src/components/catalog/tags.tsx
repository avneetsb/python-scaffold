import { DsSurface, type DsSurfaceProps } from "../surface";

export type TagsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Tags — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Tags(props: TagsProps) {
  return <DsSurface component="tags" label="Tags" {...props} />;
}
