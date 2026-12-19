import { useId, useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "multi-line";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-multi-root] textarea { padding: 12px; }",
);

/** Whether text is within its length limit and how many characters remain. */
export function textBudget(text: string, limit: number): { remaining: number; over: boolean } {
  const remaining = limit - text.length;
  return { remaining, over: remaining < 0 };
}

export interface MultiLineTextAreasProps {
  limit?: number;
  onChange?: (text: string) => void;
  label?: string;
}

/**
 * MultiLineTextAreas (research multi-line-text-areas.md): a visible label (never a placeholder
 * as name), a counter linked by aria-describedby, 16 px text so iOS does not zoom, and
 * vertical resize only (resize: none would remove the handle some users rely on).
 */
export function MultiLineTextAreas({
  limit = 200,
  onChange,
  label = "Notes",
}: MultiLineTextAreasProps) {
  const [text, setText] = useState("");
  const { remaining, over } = textBudget(text, limit);
  const id = useId();
  const countId = `${id}-count`;
  return (
    <div data-multi-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        rows={4}
        value={text}
        aria-invalid={over}
        aria-describedby={countId}
        style={{ fontSize: "16px", resize: "vertical" }}
        onChange={(e) => {
          setText(e.target.value);
          onChange?.(e.target.value);
        }}
      />
      <p id={countId} role={over ? "alert" : "status"} data-remaining={remaining}>
        {over ? `${-remaining} over the limit` : `${remaining} characters left`}
      </p>
    </div>
  );
}
