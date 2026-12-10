import { DsSurface, type DsSurfaceProps } from "../surface";

export type SplitPanesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Split panes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SplitPanes(props: SplitPanesProps) {
  return <DsSurface component="split-panes" label="Split panes" {...props} />;
}
