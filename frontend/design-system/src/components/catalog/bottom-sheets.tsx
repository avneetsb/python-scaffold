import { DsSurface, type DsSurfaceProps } from "../surface";

export type BottomSheetsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Bottom sheets — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function BottomSheets(props: BottomSheetsProps) {
  return <DsSurface component="bottom-sheets" label="Bottom sheets" {...props} />;
}
