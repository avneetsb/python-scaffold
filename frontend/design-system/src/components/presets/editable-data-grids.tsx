import { useId, useState, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "editable";
const CONTAINER_CSS = [
  "[data-editable-data-grids-root] td { padding: 8px; }",
  "[data-editable-data-grids-root] input { min-height: 44px; min-width: 44px; padding: 0 8px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-editable-data-grids-root] td { padding: 12px; } [data-editable-data-grids-root] input { min-width: 160px; }",
  ),
].join("\n");

/** A cell edit is accepted when the text parses as a finite number; otherwise the cell keeps its value. */
export function commitNumber(text: string, current: number): number {
  const trimmed = text.trim();
  if (trimmed === "") return current;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : current;
}

export interface EditableDataGridsProps {
  initial?: readonly number[];
  label?: string;
  onCommit?: (index: number, value: number) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/** EditableDataGrids: numeric cells edited in place; Enter or leaving the cell commits; a non-numeric entry is rejected, flagged and the cell keeps its value (ADR-0014). */
export function EditableDataGrids({
  initial = [10, 20, 30],
  label = "Quantities",
  onCommit,
  loading = false,
  error,
  disabled = false,
}: EditableDataGridsProps) {
  const [values, setValues] = useState<number[]>([...initial]);
  const [rejected, setRejected] = useState<number | null>(null);
  const baseId = useId();

  function commit(index: number, text: string) {
    const current = values[index] ?? 0;
    const next = commitNumber(text, current);
    const accepted = text.trim() !== "" && Number.isFinite(Number(text.trim()));
    setRejected(accepted ? null : index);
    if (accepted && next !== current) {
      setValues((v) => v.map((x, i) => (i === index ? next : x)));
      onCommit?.(index, next);
    }
  }

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading quantities…</p>;
  else if (values.length === 0) content = <p>No quantities to edit.</p>;
  else
    content = (
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Quantity</th>
          </tr>
        </thead>
        <tbody>
          {values.map((v, i) => {
            const errorId = `${baseId}-error-${i}`;
            return (
              <tr key={i}>
                <td>
                  <input
                    aria-label={`${label} row ${i + 1}`}
                    defaultValue={String(v)}
                    disabled={disabled}
                    inputMode="decimal"
                    aria-invalid={rejected === i}
                    aria-describedby={rejected === i ? errorId : undefined}
                    onBlur={(e) => commit(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commit(i, e.currentTarget.value);
                    }}
                  />
                  {rejected === i ? (
                    <span id={errorId}> Enter a number; the value was kept.</span>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );

  return (
    <div
      data-editable-data-grids-root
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
