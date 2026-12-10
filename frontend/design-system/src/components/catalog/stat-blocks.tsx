import { DsSurface, type DsSurfaceProps } from "../surface";

export interface StatBlocksProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Stat blocks — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function StatBlocks({ items, ...props }: StatBlocksProps) {
  return (
    <DsSurface component="stat-blocks" label="Stat blocks" {...props}>
      {items ? (
        <ul className="ds-surface__list">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : undefined}
    </DsSurface>
  );
}
