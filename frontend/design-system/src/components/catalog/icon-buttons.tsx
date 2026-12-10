import { DsSurface, type DsSurfaceProps } from "../surface";

export type IconButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Icon buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function IconButtons(props: IconButtonsProps) {
  return <DsSurface component="icon-buttons" label="Icon buttons" {...props} />;
}
