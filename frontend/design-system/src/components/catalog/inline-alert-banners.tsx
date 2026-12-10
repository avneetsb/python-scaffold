import { DsSurface, type DsSurfaceProps } from "../surface";

export type InlineAlertBannersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Inline alert banners — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function InlineAlertBanners(props: InlineAlertBannersProps) {
  return <DsSurface component="inline-alert-banners" label="Inline alert banners" {...props} />;
}
