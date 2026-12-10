import { DsSurface, type DsSurfaceProps } from "../surface";

export type SkipToContentLinksProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Skip-to-content links — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SkipToContentLinks(props: SkipToContentLinksProps) {
  return <DsSurface component="skip-to-content-links" label="Skip-to-content links" {...props} />;
}
