import { DsSurface, type DsSurfaceProps } from "../surface";

export type ProgressBarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Progress bars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ProgressBars(props: ProgressBarsProps) {
  return <DsSurface component="progress-bars" label="Progress bars" {...props} />;
}
