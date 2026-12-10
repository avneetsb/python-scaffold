import { DsSurface, type DsSurfaceProps } from "../surface";

export type ErrorPagesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Error pages (404/500) — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ErrorPages(props: ErrorPagesProps) {
  return <DsSurface component="error-pages" label="Error pages (404/500)" {...props} />;
}
