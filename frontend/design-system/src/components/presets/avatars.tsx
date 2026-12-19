import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "avatars";
const CONTAINER_CSS = [
  "[data-avatars-root] > img, [data-avatars-root] > [role=img] { display: inline-flex; align-items: center; justify-content: center; width: 2rem; height: 2rem; border-radius: var(--ds-radius-full); object-fit: cover; background: var(--ds-color-brand-100); color: var(--ds-color-brand-800); font-size: var(--ds-text-xs); font-weight: var(--ds-weight-semibold); }",
  "[data-avatars-root] [data-avatars-name] { display: none; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-avatars-root] { display: flex; align-items: center; gap: var(--ds-space-2); } [data-avatars-root] > img, [data-avatars-root] > [role=img] { width: 2.5rem; height: 2.5rem; font-size: var(--ds-text-sm); } [data-avatars-root] [data-avatars-name] { display: inline; color: var(--ds-text); font-size: var(--ds-text-sm); }",
  ),
].join("\n");

/** Initials for a name: the first letter of the first and last words, uppercase; a blank name gives "?". */
export function initialsOf(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return "?";
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export interface AvatarsProps {
  name?: string;
  src?: string;
}

/** Avatars: a person's picture, or their initials when no picture is available or the picture fails to load (ADR-0014). */
export function Avatars({ name = "Ada Lovelace", src }: AvatarsProps) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const displayName = name.trim() === "" ? "Unknown person" : name.trim();
  const showPicture = src !== undefined && src !== "" && src !== failedSrc;

  return (
    <div data-avatars-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {showPicture ? (
        <img src={src} alt={displayName} onError={() => setFailedSrc(src)} />
      ) : (
        <span role="img" aria-label={displayName}>
          {initialsOf(name)}
        </span>
      )}
      <span data-avatars-name aria-hidden="true">
        {displayName}
      </span>
    </div>
  );
}
