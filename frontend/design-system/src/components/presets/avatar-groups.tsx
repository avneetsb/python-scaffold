/** Splits a list into the names shown and the count hidden behind a "+N" overflow. */
export function visibleAvatars(
  names: readonly string[],
  max: number,
): { shown: string[]; hidden: number } {
  const limit = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 0;
  return { shown: names.slice(0, limit), hidden: Math.max(0, names.length - limit) };
}

export interface AvatarGroupsProps {
  names?: readonly string[];
  max?: number;
  label?: string;
}

/** AvatarGroups: several people in a row; the ones beyond the limit are counted, not dropped silently (ADR-0014). */
export function AvatarGroups({
  names = ["Ada", "Grace", "Linus", "Ken"],
  max = 3,
  label = "Members",
}: AvatarGroupsProps) {
  const { shown, hidden } = visibleAvatars(names, max);
  return (
    <div role="group" aria-label={label}>
      {shown.map((n) => (
        <span key={n} title={n}>
          {n[0]}
        </span>
      ))}
      {hidden > 0 ? <span aria-label={`${hidden} more`}>+{hidden}</span> : null}
    </div>
  );
}
