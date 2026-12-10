import { DsSurface, type DsSurfaceProps } from "../surface";

export type AnchorLinksProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Anchor links — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function AnchorLinks(props: AnchorLinksProps) {
  return <DsSurface component="anchor-links" label="Anchor links" {...props} />;
}
