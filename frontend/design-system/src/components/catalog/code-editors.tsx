import { DsSurface, type DsSurfaceProps } from "../surface";

export type CodeEditorsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Code editors — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CodeEditors(props: CodeEditorsProps) {
  return <DsSurface component="code-editors" label="Code editors" {...props} />;
}
