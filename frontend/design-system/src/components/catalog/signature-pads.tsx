import { DsSurface, type DsSurfaceProps } from "../surface";

export type SignaturePadsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Signature pads — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SignaturePads(props: SignaturePadsProps) {
  return <DsSurface component="signature-pads" label="Signature pads" {...props} />;
}
