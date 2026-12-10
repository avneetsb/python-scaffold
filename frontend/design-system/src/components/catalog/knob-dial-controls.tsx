import { DsSurface, type DsSurfaceProps } from "../surface";

export type KnobDialControlsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Knob/Dial controls — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function KnobDialControls(props: KnobDialControlsProps) {
  return <DsSurface component="knob-dial-controls" label="Knob/Dial controls" {...props} />;
}
