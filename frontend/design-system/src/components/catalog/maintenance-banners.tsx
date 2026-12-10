import { DsSurface, type DsSurfaceProps } from "../surface";

export type MaintenanceBannersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Maintenance banners — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MaintenanceBanners(props: MaintenanceBannersProps) {
  return <DsSurface component="maintenance-banners" label="Maintenance banners" {...props} />;
}
