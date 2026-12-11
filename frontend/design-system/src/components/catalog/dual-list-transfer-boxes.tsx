import { DsSurface, type DsSurfaceProps } from "../surface";

export type DualListTransferBoxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Dual-list transfer boxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DualListTransferBoxes(props: DualListTransferBoxesProps) {
  return (
    <DsSurface component="dual-list-transfer-boxes" label="Dual-list transfer boxes" {...props} />
  );
}
