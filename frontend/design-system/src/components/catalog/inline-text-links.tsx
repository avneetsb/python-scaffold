import { DsSurface, type DsSurfaceProps } from "../surface";

export type InlineTextLinksProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Inline text links — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function InlineTextLinks(props: InlineTextLinksProps) {
  return <DsSurface component="inline-text-links" label="Inline text links" {...props} />;
}
