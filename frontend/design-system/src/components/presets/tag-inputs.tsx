import { useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "tag";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-tag-root] input { min-height: 44px; }",
);

/** Adds a tag if it is new, non-empty and the limit is not reached; returns the list unchanged otherwise. */
export function addTag(tags: readonly string[], raw: string, limit: number): string[] {
  const tag = raw.trim();
  if (tag === "" || tags.includes(tag) || tags.length >= limit) return [...tags];
  return [...tags, tag];
}

export interface TagInputsProps {
  limit?: number;
  onChange?: (tags: string[]) => void;
  label?: string;
}

/** TagInputs: enter tags with Enter; duplicates and empty entries are ignored, and the count is capped (ADR-0014). */
export function TagInputs({ limit = 3, onChange, label = "Keywords" }: TagInputsProps) {
  const [tags, setTags] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const next = addTag(tags, draft, limit);
    setTags(next);
    setDraft("");
    onChange?.(next);
  }

  return (
    <div data-tag-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <ul aria-label={label}>
        {tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <input
        aria-label={`${label} input`}
        value={draft}
        disabled={tags.length >= limit}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {tags.length >= limit ? <p role="status">Limit of {limit} reached.</p> : null}
    </div>
  );
}
