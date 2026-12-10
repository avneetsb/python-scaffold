import { DsSurface, type DsSurfaceProps } from "../surface";

export interface BulletGraphsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Bullet graphs — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function BulletGraphs({ items, ...props }: BulletGraphsProps) {
  return (
    <DsSurface component="bullet-graphs" label="Bullet graphs" {...props}>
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
