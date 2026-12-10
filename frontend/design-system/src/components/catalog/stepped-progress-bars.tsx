import { DsSurface, type DsSurfaceProps } from "../surface";

export type SteppedProgressBarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Stepped progress bars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SteppedProgressBars(props: SteppedProgressBarsProps) {
  return <DsSurface component="stepped-progress-bars" label="Stepped progress bars" {...props} />;
}
