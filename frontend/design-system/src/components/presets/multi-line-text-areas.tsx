import { useState } from "react";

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

/** MultiLineTextAreas: a note of several lines with a live count of characters left; over the limit is flagged (ADR-0014). */
export function MultiLineTextAreas({
  limit = 200,
  onChange,
  label = "Notes",
}: MultiLineTextAreasProps) {
  const [text, setText] = useState("");
  const { remaining, over } = textBudget(text, limit);
  return (
    <div>
      <textarea
        aria-label={label}
        rows={4}
        value={text}
        aria-invalid={over}
        onChange={(e) => {
          setText(e.target.value);
          onChange?.(e.target.value);
        }}
      />
      <p role={over ? "alert" : "status"} data-remaining={remaining}>
        {over ? `${-remaining} over the limit` : `${remaining} characters left`}
      </p>
    </div>
  );
}
