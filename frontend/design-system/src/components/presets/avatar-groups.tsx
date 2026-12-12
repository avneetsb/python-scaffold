import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "avatar-groups";
const CONTAINER_CSS = [
  "[data-avatar-groups-root] [role=group] { display: flex; align-items: center; }",
  "[data-avatar-groups-root] [role=group] > * { display: inline-flex; align-items: center; justify-content: center; width: 2rem; height: 2rem; margin-inline-start: -0.5rem; border: 2px solid var(--ds-surface); border-radius: var(--ds-radius-full); background: var(--ds-color-brand-100); color: var(--ds-color-brand-800); font-size: var(--ds-text-xs); font-weight: var(--ds-weight-semibold); }",
  "[data-avatar-groups-root] [role=group] > :first-child { margin-inline-start: 0; }",
  "[data-avatar-groups-root] [data-avatar-groups-empty] { margin: 0; color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-avatar-groups-root] [role=group] { gap: var(--ds-space-2); } [data-avatar-groups-root] [role=group] > * { width: 2.5rem; height: 2.5rem; margin-inline-start: 0; font-size: var(--ds-text-sm); }",
  ),
].join("\n");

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
    <div
      data-avatar-groups-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {names.length === 0 ? (
        <p data-avatar-groups-empty>No people in this group.</p>
      ) : (
        <div role="group" aria-label={label}>
          {shown.map((n) => (
            <span key={n} role="img" aria-label={n} title={n}>
              {n[0]}
            </span>
          ))}
          {hidden > 0 ? (
            <span role="img" aria-label={`${hidden} more`}>
              +{hidden}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
