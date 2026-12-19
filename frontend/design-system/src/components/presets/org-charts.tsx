import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { type DsSurfaceProps } from "../surface";

/** One person and the name of their manager (null for a top-level person). */
export interface OrgMember {
  name: string;
  manager: string | null;
}

export interface OrgChartsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  members?: readonly OrgMember[];
  title?: string;
}

export interface OrgSummary {
  memberCount: number;
  roots: string[];
  depth: number;
  /** Manager with the most direct reports; ties go to the one listed first. */
  broadest: { name: string; reports: number } | null;
}

/**
 * Pure org-chart contract: keeps members with unique names whose manager is either null or a known member,
 * and reports the top-level people, the deepest chain (depth 1 for a root) and the broadest manager.
 * Members caught in a manager cycle never reach a root, so they are left out of the depth count.
 */
export function orgSummary(members: readonly OrgMember[]): OrgSummary {
  const byName = new Map<string, OrgMember>();
  for (const m of members) {
    if (m.name && !byName.has(m.name)) byName.set(m.name, m);
  }
  const known = [...byName.values()].filter((m) => m.manager === null || byName.has(m.manager));
  const knownNames = new Set(known.map((m) => m.name));
  const roots = known.filter((m) => m.manager === null).map((m) => m.name);
  const depthOf = (name: string): number => {
    let depth = 0;
    let current: string | null = name;
    const seen = new Set<string>();
    while (current !== null && knownNames.has(current) && !seen.has(current)) {
      seen.add(current);
      depth += 1;
      current = byName.get(current)?.manager ?? null;
    }
    return seen.size === depth && current === null ? depth : 0;
  };
  const depth = Math.max(0, ...known.map((m) => depthOf(m.name)));
  const reports = new Map<string, number>();
  for (const m of known) {
    if (m.manager !== null) reports.set(m.manager, (reports.get(m.manager) ?? 0) + 1);
  }
  let broadest: OrgSummary["broadest"] = null;
  for (const [name, count] of reports) {
    if (!broadest || count > broadest.reports) broadest = { name, reports: count };
  }
  return { memberCount: known.length, roots, depth, broadest };
}

/**
 * Org chart: members drawn as rows indented by depth. The accessible description comes from the same summary.
 */
export function OrgCharts({ members = [], title, loading, error, ...surface }: OrgChartsProps) {
  const summary = orgSummary(members);
  const label = title ?? "Org charts";
  if (summary.memberCount === 0 || !summary.broadest) {
    return (
      <ChartFrame
        component="org-charts"
        label={label}
        empty
        loading={loading}
        error={error}
        {...surface}
      />
    );
  }
  const byName = new Map(members.map((m) => [m.name, m] as const));
  const levelOf = (name: string): number => {
    let level = 0;
    let current = byName.get(name)?.manager ?? null;
    while (current !== null && byName.has(current) && level < 50) {
      level += 1;
      current = byName.get(current)?.manager ?? null;
    }
    return level;
  };
  const rows = [...new Set(members.map((m) => m.name))]
    .filter((n) => summary.roots.includes(n) || byName.get(n)?.manager != null)
    .slice(0, 12);
  const description = `Org chart of ${summary.memberCount} people; ${summary.roots.length} top-level; depth ${summary.depth}; ${summary.broadest.name} has the most direct reports (${summary.broadest.reports}).`;
  return (
    <ChartFrame
      component="org-charts"
      label={label}
      empty={false}
      loading={loading}
      error={error}
      {...surface}
    >
      <svg
        role="img"
        aria-label={description}
        width={320}
        height={rows.length * 18 + 8}
        viewBox={`0 0 320 ${rows.length * 18 + 8}`}
      >
        {rows.map((name, i) => (
          <text key={name} x={8 + levelOf(name) * 16} y={i * 18 + 14} fontSize={11}>
            {name}
          </text>
        ))}
      </svg>
    </ChartFrame>
  );
}
