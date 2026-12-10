import { DsSurface, type DsSurfaceProps } from "../surface";

export type MarkdownEditorsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Markdown editors — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MarkdownEditors(props: MarkdownEditorsProps) {
  return <DsSurface component="markdown-editors" label="Markdown editors" {...props} />;
}
