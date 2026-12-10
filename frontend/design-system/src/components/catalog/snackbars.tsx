import { DsSurface, type DsSurfaceProps } from "../surface";

export type SnackbarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Snackbars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Snackbars(props: SnackbarsProps) {
  return <DsSurface component="snackbars" label="Snackbars" {...props} />;
}
