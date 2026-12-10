import { DsSurface, type DsSurfaceProps } from "../surface";

export type CommandPalettesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Command palettes (Ctrl+K) — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CommandPalettes(props: CommandPalettesProps) {
  return <DsSurface component="command-palettes" label="Command palettes (Ctrl+K)" {...props} />;
}
