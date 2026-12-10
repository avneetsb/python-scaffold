import { DsSurface, type DsSurfaceProps } from "../surface";

export type SearchBarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Search bars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SearchBars(props: SearchBarsProps) {
  return <DsSurface component="search-bars" label="Search bars" {...props} />;
}
