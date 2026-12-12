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

/** Avatars: a person's picture, or their initials when no picture is available (ADR-0014). */
export function Avatars({ name = "Ada Lovelace", src }: AvatarsProps) {
  if (src) return <img src={src} alt={name} className="ds-h-8 ds-w-8 ds-rounded-full" />;
  return (
    <span
      role="img"
      aria-label={name}
      className="ds-inline-flex ds-items-center ds-justify-center ds-h-8 ds-w-8 ds-rounded-full"
    >
      {initialsOf(name)}
    </span>
  );
}
