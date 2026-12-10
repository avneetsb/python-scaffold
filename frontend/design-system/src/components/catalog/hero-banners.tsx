import { DsSurface, type DsSurfaceProps } from "../surface";

export type HeroBannersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Hero banners — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function HeroBanners(props: HeroBannersProps) {
  return <DsSurface component="hero-banners" label="Hero banners" {...props} />;
}
