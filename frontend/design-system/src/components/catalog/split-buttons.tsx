import { DsSurface, type DsSurfaceProps } from "../surface";

export type SplitButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Split buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SplitButtons(props: SplitButtonsProps) {
  return <DsSurface component="split-buttons" label="Split buttons" {...props} />;
}
