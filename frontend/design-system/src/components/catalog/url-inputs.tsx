import { DsSurface, type DsSurfaceProps } from "../surface";

export type URLInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * URL inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function URLInputs(props: URLInputsProps) {
  return <DsSurface component="url-inputs" label="URL inputs" {...props} />;
}
