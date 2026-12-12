import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "transfer";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-transfer-root] button { min-height: 44px; }",
);

/** Moves the chosen items from one list to the other, preserving the source order; unknown items are ignored. */
export function transfer(
  from: readonly string[],
  to: readonly string[],
  chosen: readonly string[],
) {
  const moving = new Set(chosen.filter((c) => from.includes(c)));
  return {
    from: from.filter((x) => !moving.has(x)),
    to: [...to, ...from.filter((x) => moving.has(x))],
  };
}

export interface DualListTransferBoxesProps {
  available?: readonly string[];
  selected?: readonly string[];
  onChange?: (selected: string[]) => void;
}

/** DualListTransferBoxes: items move between an available list and a selected list; the selected list is reported after each move (ADR-0014). */
export function DualListTransferBoxes({
  available = ["Reports", "Billing", "Audit"],
  selected = ["Dashboard"],
  onChange,
}: DualListTransferBoxesProps) {
  const [left, setLeft] = useState<string[]>([...available]);
  const [right, setRight] = useState<string[]>([...selected]);

  function add(item: string) {
    const next = transfer(left, right, [item]);
    setLeft(next.from);
    setRight(next.to);
    onChange?.(next.to);
  }

  function remove(item: string) {
    const next = transfer(right, left, [item]);
    setRight(next.from);
    setLeft(next.to);
    onChange?.(next.from);
  }

  return (
    <div data-transfer-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <ul aria-label="Available">
        {left.map((item) => (
          <li key={item}>
            <button type="button" onClick={() => add(item)}>
              Add {item}
            </button>
          </li>
        ))}
      </ul>
      <ul aria-label="Selected">
        {right.map((item) => (
          <li key={item}>
            <button type="button" onClick={() => remove(item)}>
              Remove {item}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
