import { useState, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "datatables";
const CONTAINER_CSS = [
  "[data-data-tables-root] th, [data-data-tables-root] td { padding: 8px; text-align: start; }",
  "[data-data-tables-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-data-tables-root] th, [data-data-tables-root] td { padding: 12px; }",
  ),
].join("\n");

export interface DataTablesProps {
  columns?: readonly string[];
  rows?: ReadonlyArray<readonly string[]>;
  label?: string;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/** Orders rows by one column; numeric-looking cells sort as numbers, others as text. Returns a new array. */
export function sortRows(
  rows: ReadonlyArray<readonly string[]>,
  column: number,
  direction: "asc" | "desc",
): string[][] {
  const sign = direction === "asc" ? 1 : -1;
  return rows
    .map((row) => [...row])
    .sort((a, b) => {
      const x = a[column] ?? "";
      const y = b[column] ?? "";
      const nx = Number(x);
      const ny = Number(y);
      const numeric = x !== "" && y !== "" && Number.isFinite(nx) && Number.isFinite(ny);
      const cmp = numeric ? nx - ny : x.localeCompare(y);
      return cmp * sign;
    });
}

/** The aria-sort value for a header: the sorted direction for the active column, otherwise none. */
export function ariaSortFor(
  sort: { column: number; direction: "asc" | "desc" } | null,
  column: number,
): "ascending" | "descending" | "none" {
  if (sort?.column !== column) return "none";
  return sort.direction === "asc" ? "ascending" : "descending";
}

/** DataTables: a table whose columns sort on request; clicking a header toggles ascending and descending; with no rows the header stays and says so (ADR-0014). */
export function DataTables({
  columns = ["Name", "Amount"],
  rows = [
    ["Rent", "1200"],
    ["Food", "350"],
    ["Travel", "90"],
  ],
  label = "Expenses",
  loading = false,
  error,
  disabled = false,
}: DataTablesProps) {
  const [sort, setSort] = useState<{ column: number; direction: "asc" | "desc" } | null>(null);
  const shown = sort ? sortRows(rows, sort.column, sort.direction) : rows.map((r) => [...r]);

  function toggle(column: number) {
    setSort((prev) => {
      if (prev?.column === column)
        return { column, direction: prev.direction === "asc" ? "desc" : "asc" };
      return { column, direction: "asc" };
    });
  }

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading rows…</p>;
  else
    content = (
      <table aria-label={label}>
        <thead>
          <tr>
            {columns.map((name, i) => (
              <th key={name} aria-sort={ariaSortFor(sort, i)}>
                <button type="button" disabled={disabled} onClick={() => toggle(i)}>
                  {name}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>No rows to show.</td>
            </tr>
          ) : (
            shown.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}>{cell}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    );

  return (
    <div
      data-data-tables-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
