import { DsSurface, type DsSurfaceProps } from "../surface";

export type HorizontalRulesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Horizontal rules — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function HorizontalRules(props: HorizontalRulesProps) {
  return <DsSurface component="horizontal-rules" label="Horizontal rules" {...props} />;
}
