import { DsSurface, type DsSurfaceProps } from "../surface";

export type RichTextEditorsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Rich text editors (WYSIWYG) — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RichTextEditors(props: RichTextEditorsProps) {
  return <DsSurface component="rich-text-editors" label="Rich text editors (WYSIWYG)" {...props} />;
}
