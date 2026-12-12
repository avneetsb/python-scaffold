import { useId, useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "tags";
const CONTAINER_CSS = [
  "[data-tags-root] ul { display: flex; flex-direction: column; align-items: flex-start; gap: var(--ds-space-2); list-style: none; margin: 0; padding: 0; }",
  "[data-tags-root] li { display: inline-flex; align-items: center; gap: var(--ds-space-1); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-sm); background: var(--ds-surface-muted); color: var(--ds-text); padding: 0 var(--ds-space-1) 0 var(--ds-space-2); font-size: var(--ds-text-sm); }",
  "[data-tags-root] button { min-width: 44px; min-height: 44px; border: 0; background: transparent; color: var(--ds-text-muted); font: inherit; cursor: pointer; }",
  "[data-tags-root] input { min-height: 44px; width: 100%; box-sizing: border-box; padding: 0 var(--ds-space-3); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); font: inherit; }",
  "[data-tags-root] input[aria-invalid=true] { border-color: var(--ds-color-danger-600); }",
  "[data-tags-root] button:focus-visible, [data-tags-root] input:focus-visible { outline: 2px solid var(--ds-color-brand-500); outline-offset: 2px; }",
  "[data-tags-root] [data-tags-message] { margin: var(--ds-space-1) 0 0; color: var(--ds-color-danger-600); font-size: var(--ds-text-xs); }",
  "[data-tags-root] [data-tags-empty] { margin: 0 0 var(--ds-space-2); color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-tags-root] ul { flex-direction: row; flex-wrap: wrap; align-items: center; }",
  ),
].join("\n");

export interface TagsProps {
  initial?: readonly string[];
  disabled?: boolean;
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
export function Tags({
  initial = ["design"],
  disabled = false,
  onChange,
  label = "Tags",
}: TagsProps) {
  const [tags, setTags] = useState<string[]>([...initial]);
  const [draft, setDraft] = useState("");
  const [rejected, setRejected] = useState<string | null>(null);
  const messageId = useId();

  function update(next: string[]) {
    setTags(next);
    onChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    const tag = normaliseTag(draft, tags);
    if (tag !== null) {
      update([...tags, tag]);
      setRejected(null);
    } else if (draft.trim().length > 0) {
      setRejected(`"${draft.trim()}" is already a tag.`);
      return;
    }
    setDraft("");
  }

  return (
    <div data-tags-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="group" aria-label={label}>
        {tags.length === 0 ? <p data-tags-empty>No tags yet.</p> : null}
        <ul>
          {tags.map((tag) => (
            <li key={tag}>
              <span>{tag}</span>
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                disabled={disabled}
                onClick={() => update(tags.filter((t) => t !== tag))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <input
          aria-label="Add tag"
          aria-invalid={rejected !== null}
          aria-describedby={rejected !== null ? messageId : undefined}
          value={draft}
          disabled={disabled}
          onChange={(e) => {
            setDraft(e.target.value);
            setRejected(null);
          }}
          onKeyDown={onKeyDown}
        />
        {rejected !== null ? (
          <p id={messageId} role="status" data-tags-message>
            {rejected}
          </p>
        ) : null}
      </div>
    </div>
  );
}
