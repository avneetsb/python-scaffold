import { DsSurface, type DsSurfaceProps } from "../surface";

export interface OrgChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Org charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function OrgCharts({ items, ...props }: OrgChartsProps) {
  return (
    <DsSurface component="org-charts" label="Org charts" {...props}>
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
