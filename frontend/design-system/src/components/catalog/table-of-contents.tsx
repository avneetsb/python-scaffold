import { DsSurface, type DsSurfaceProps } from "../surface";

export interface TableOfContentsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Table of contents (TOC) — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function TableOfContents({ items, ...props }: TableOfContentsProps) {
  return (
    <DsSurface component="table-of-contents" label="Table of contents (TOC)" {...props}>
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
