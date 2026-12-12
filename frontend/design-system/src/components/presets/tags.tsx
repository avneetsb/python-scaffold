import { useState, type KeyboardEvent } from "react";

export interface TagsProps {
  initial?: readonly string[];
  onChange?: (tags: string[]) => void;
  label?: string;
}

/** Normalises a candidate tag: trimmed, lower-cased, and rejected when empty or already present. */
export function normaliseTag(raw: string, existing: readonly string[]): string | null {
  const tag = raw.trim().toLowerCase();
  if (tag.length === 0 || existing.includes(tag)) return null;
  return tag;
}

/** Tags: a set of labels the user can add to and remove from; each change reports the full set (ADR-0014). */
export function Tags({ initial = ["design"], onChange, label = "Tags" }: TagsProps) {
  const [tags, setTags] = useState<string[]>([...initial]);
  const [draft, setDraft] = useState("");

  function update(next: string[]) {
    setTags(next);
    onChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    const tag = normaliseTag(draft, tags);
    if (tag !== null) update([...tags, tag]);
    setDraft("");
  }

  return (
    <div aria-label={label}>
      <ul>
        {tags.map((tag) => (
          <li key={tag}>
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => update(tags.filter((t) => t !== tag))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <input
        aria-label="Add tag"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
