import { useState } from "react";

export interface DataTablesProps {
  columns?: readonly string[];
  rows?: ReadonlyArray<readonly string[]>;
  label?: string;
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

  return (
    <table aria-label={label}>
      <thead>
        <tr>
          {columns.map((name, i) => (
            <th key={name} aria-sort={ariaSortFor(sort, i)}>
              <button type="button" onClick={() => toggle(i)}>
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
}
