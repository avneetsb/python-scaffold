import { DsSurface, type DsSurfaceProps } from "../surface";

export type PaginationProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Pagination — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Pagination(props: PaginationProps) {
  return <DsSurface component="pagination" label="Pagination" {...props} />;
}
