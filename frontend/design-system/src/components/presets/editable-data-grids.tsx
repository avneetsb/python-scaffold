import { useState } from "react";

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
}

/** EditableDataGrids: numeric cells edited in place; a non-numeric entry is rejected and the cell keeps its value (ADR-0014). */
export function EditableDataGrids({
  initial = [10, 20, 30],
  label = "Quantities",
  onCommit,
}: EditableDataGridsProps) {
  const [values, setValues] = useState<number[]>([...initial]);
  const [rejected, setRejected] = useState<number | null>(null);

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

  return (
    <table aria-label={label}>
      <tbody>
        {values.map((v, i) => (
          <tr key={i}>
            <td>
              <input
                aria-label={`${label} row ${i + 1}`}
                defaultValue={String(v)}
                aria-invalid={rejected === i}
                onBlur={(e) => commit(i, e.target.value)}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
