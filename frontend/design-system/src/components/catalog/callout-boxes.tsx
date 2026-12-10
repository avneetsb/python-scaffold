import { DsSurface, type DsSurfaceProps } from "../surface";

export type CalloutBoxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Callout boxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CalloutBoxes(props: CalloutBoxesProps) {
  return <DsSurface component="callout-boxes" label="Callout boxes" {...props} />;
}
