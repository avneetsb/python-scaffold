import { DsSurface, type DsSurfaceProps } from "../surface";

export type BreadcrumbsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Breadcrumbs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Breadcrumbs(props: BreadcrumbsProps) {
  return <DsSurface component="breadcrumbs" label="Breadcrumbs" {...props} />;
}
