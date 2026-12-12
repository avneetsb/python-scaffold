export const DIRECTIONS = ["row", "column"] as const;
export const ALIGNMENTS = ["start", "center", "end"] as const;
export type Direction = (typeof DIRECTIONS)[number];
export type Alignment = (typeof ALIGNMENTS)[number];

/** Only the listed direction is accepted; anything else falls back to row, so an unknown value cannot break the layout. */
export function safeDirection(value: string): Direction {
  return (DIRECTIONS as readonly string[]).includes(value) ? (value as Direction) : "row";
}

/** Only the listed alignment is accepted; anything else falls back to start. */
export function safeAlignment(value: string): Alignment {
  return (ALIGNMENTS as readonly string[]).includes(value) ? (value as Alignment) : "start";
}

export interface FlexboxContainersProps {
  direction?: string;
  align?: string;
  children?: React.ReactNode;
}

/** FlexboxContainers: a box that lays its children in a row or column; invalid settings fall back to safe defaults (ADR-0014). */
export function FlexboxContainers({
  direction = "row",
  align = "start",
  children = "Items",
}: FlexboxContainersProps) {
  const d = safeDirection(direction);
  const a = safeAlignment(align);
  return (
    <div
      data-direction={d}
      data-align={a}
      style={{ display: "flex", flexDirection: d, alignItems: a }}
    >
      {children}
    </div>
  );
}
