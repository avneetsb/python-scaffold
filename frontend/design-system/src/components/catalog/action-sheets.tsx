import { DsSurface, type DsSurfaceProps } from "../surface";

export type ActionSheetsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Action sheets — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ActionSheets(props: ActionSheetsProps) {
  return <DsSurface component="action-sheets" label="Action sheets" {...props} />;
}
