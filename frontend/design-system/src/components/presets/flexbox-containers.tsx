import type { ReactNode } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "flexbox";
const CONTAINER_CSS = [
  "[data-flex-root] [data-flex-box] { display: flex; flex-direction: column; flex-wrap: wrap; gap: 8px; }",
  "[data-flex-root] [data-flex-box] > * { min-height: 44px; display: flex; align-items: center; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-flex-root] [data-flex-box] { flex-direction: var(--flex-direction, row); align-items: var(--flex-align, flex-start); }",
  ),
].join("\n");

export const DIRECTIONS = ["row", "column"] as const;
export const ALIGNMENTS = ["start", "center", "end"] as const;
export type Direction = (typeof DIRECTIONS)[number];
export type Alignment = (typeof ALIGNMENTS)[number];

const CSS_ALIGN: Readonly<Record<Alignment, string>> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
};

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
  children?: ReactNode;
}

/**
 * FlexboxContainers: a box that lays its children in a column on narrow containers and in the requested direction from
 * 640 CSS pixels. An unsupported setting is named in a status message and falls back to a safe value (ADR-0014).
 */
export function FlexboxContainers({
  direction = "row",
  align = "start",
  children,
}: FlexboxContainersProps) {
  const safeDir = safeDirection(direction);
  const safeAl = safeAlignment(align);
  const unsupported = safeDir !== direction || safeAl !== align;
  return (
    <div data-flex-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {unsupported ? (
        <p role="status">
          Unsupported setting; showing {safeDir} and {safeAl}.
        </p>
      ) : null}
      <div
        role="group"
        aria-label="Flex container"
        data-flex-box
        data-direction={safeDir}
        data-align={safeAl}
        style={{
          ["--flex-direction" as string]: safeDir,
          ["--flex-align" as string]: CSS_ALIGN[safeAl],
        }}
      >
        {children ?? (
          <>
            <span>One</span>
            <span>Two</span>
            <span>Three</span>
          </>
        )}
      </div>
    </div>
  );
}
