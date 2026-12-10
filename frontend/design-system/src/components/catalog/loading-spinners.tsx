import { DsSurface, type DsSurfaceProps } from "../surface";

export type LoadingSpinnersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Loading spinners — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function LoadingSpinners(props: LoadingSpinnersProps) {
  return <DsSurface component="loading-spinners" label="Loading spinners" {...props} />;
}
