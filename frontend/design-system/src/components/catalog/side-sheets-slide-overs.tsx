import { DsSurface, type DsSurfaceProps } from "../surface";

export type SideSheetsSlideOversProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Side sheets/Slide-overs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SideSheetsSlideOvers(props: SideSheetsSlideOversProps) {
  return (
    <DsSurface component="side-sheets-slide-overs" label="Side sheets/Slide-overs" {...props} />
  );
}
