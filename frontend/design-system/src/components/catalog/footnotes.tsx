import { DsSurface, type DsSurfaceProps } from "../surface";

export type FootnotesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Footnotes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Footnotes(props: FootnotesProps) {
  return <DsSurface component="footnotes" label="Footnotes" {...props} />;
}
