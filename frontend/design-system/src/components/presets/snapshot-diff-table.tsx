import { useState } from "react";
import { money, toDecimalString } from "../../finance/money";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "snapshot-diff-table";
const CONTAINER_CSS = [
  "[data-snapshot-diff-table-root] table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-snapshot-diff-table-root] th, [data-snapshot-diff-table-root] td { padding: var(--ds-space-2) var(--ds-space-1); text-align: start; }",
  "[data-snapshot-diff-table-root] th { font-size: var(--ds-text-sm); color: var(--ds-text-muted); }",
  "[data-snapshot-diff-table-root] .snapshot-diff-table__amount { text-align: end; }",
  "[data-snapshot-diff-table-root] label { display: inline-flex; align-items: center; gap: var(--ds-space-2); min-height: 44px; color: var(--ds-text); }",
  "[data-snapshot-diff-table-root] input[type='checkbox'] { width: 24px; height: 24px; }",
  "[data-snapshot-diff-table-root] .snapshot-diff-table__summary { color: var(--ds-text-muted); font-size: var(--ds-text-sm); margin-block: var(--ds-space-2); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-snapshot-diff-table-root] th, [data-snapshot-diff-table-root] td { padding-inline: var(--ds-space-3); }",
  ),
].join("\n");

/** One keyed figure in a snapshot, in integer minor units (decision D8). */
export interface SnapshotEntry {
  readonly key: string;
  readonly minor: number;
}

export type ChangeStatus = "added" | "removed" | "updated" | "unchanged";

export interface SnapshotChange {
  readonly key: string;
  readonly status: ChangeStatus;
  /** Null when the key is not in the earlier snapshot. */
  readonly beforeMinor: bigint | null;
  /** Null when the key is not in the later snapshot. */
  readonly afterMinor: bigint | null;
  /** After minus before, with a missing side counted as zero. */
  readonly deltaMinor: bigint;
}

/**
 * Compare two snapshots row by row, by key. A key in only the later snapshot is added, only the earlier one is
 * removed, a key in both with a different figure is updated, and otherwise it is unchanged. Rows are sorted by key. Pure.
 */
export function diffSnapshots(
  before: readonly SnapshotEntry[],
  after: readonly SnapshotEntry[],
): SnapshotChange[] {
  const earlier = new Map(before.map((e) => [e.key, BigInt(e.minor)]));
  const later = new Map(after.map((e) => [e.key, BigInt(e.minor)]));
  const keys = Array.from(new Set([...earlier.keys(), ...later.keys()])).sort((a, b) =>
    a < b ? -1 : a > b ? 1 : 0,
  );
  return keys.map((key) => {
    const beforeMinor = earlier.get(key) ?? null;
    const afterMinor = later.get(key) ?? null;
    let status: ChangeStatus = "unchanged";
    if (beforeMinor === null) status = "added";
    else if (afterMinor === null) status = "removed";
    else if (beforeMinor !== afterMinor) status = "updated";
    return {
      key,
      status,
      beforeMinor,
      afterMinor,
      deltaMinor: (afterMinor ?? 0n) - (beforeMinor ?? 0n),
    };
  });
}

const STATUS_WORD: Readonly<Record<ChangeStatus, string>> = {
  added: "Added",
  removed: "Removed",
  updated: "Updated",
  unchanged: "Unchanged",
};

/** Exact decimal of a minor-unit amount with a leading + for a rise, so the sign is text, not color. Pure. */
export function signedDecimal(minor: bigint, currency: string): string {
  const text = toDecimalString(money(minor, currency));
  return minor > 0n ? `+${text}` : text;
}

/** Summary sentence: how many rows changed and how many of each kind. Pure. */
export function diffSummary(changes: readonly SnapshotChange[]): string {
  const count = (status: ChangeStatus) => changes.filter((c) => c.status === status).length;
  const changed = changes.length - count("unchanged");
  return `${changed} changed of ${changes.length} rows: ${count("added")} added, ${count("removed")} removed, ${count("updated")} updated.`;
}

const DEFAULT_BEFORE: readonly SnapshotEntry[] = [
  { key: "Revenue", minor: 100000 },
  { key: "Cash", minor: 50000 },
  { key: "Debt", minor: 20000 },
];

const DEFAULT_AFTER: readonly SnapshotEntry[] = [
  { key: "Revenue", minor: 105000 },
  { key: "Cash", minor: 50000 },
  { key: "Fees", minor: 1250 },
];

export interface SnapshotDiffTableProps {
  before?: readonly SnapshotEntry[];
  after?: readonly SnapshotEntry[];
  currency?: string;
  label?: string;
}

/**
 * SnapshotDiffTable: two dated snapshots compared row by row (research fin-compare-extra.md, Y42 and Skyvia). The
 * default view lists only changed rows; a checkbox adds the unchanged ones. Each row names its status in words and
 * gives the exact before, after and change, so a change is never shown by color alone. The label around the native
 * checkbox is at least 44 pixels tall.
 */
export function SnapshotDiffTable({
  before = DEFAULT_BEFORE,
  after = DEFAULT_AFTER,
  currency = "USD",
  label = "Snapshot diff table",
}: SnapshotDiffTableProps) {
  const [showUnchanged, setShowUnchanged] = useState(false);
  const changes = diffSnapshots(before, after);
  const shown = showUnchanged ? changes : changes.filter((c) => c.status !== "unchanged");
  return (
    <div
      data-snapshot-diff-table-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="snapshot-diff-table" label={label} aria-label={label}>
        <label>
          <input
            type="checkbox"
            checked={showUnchanged}
            onChange={(event) => setShowUnchanged(event.target.checked)}
          />
          Show unchanged rows
        </label>
        <p className="snapshot-diff-table__summary">{diffSummary(changes)}</p>
        <table>
          <caption>Snapshot differences by key, in minor-unit decimals of {currency}</caption>
          <thead>
            <tr>
              <th scope="col">Key</th>
              <th scope="col" className="snapshot-diff-table__amount">
                Before
              </th>
              <th scope="col" className="snapshot-diff-table__amount">
                After
              </th>
              <th scope="col" className="snapshot-diff-table__amount">
                Change
              </th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.key} data-status={c.status}>
                <th scope="row">{c.key}</th>
                <td className="snapshot-diff-table__amount">
                  {c.beforeMinor === null ? "—" : toDecimalString(money(c.beforeMinor, currency))}
                </td>
                <td className="snapshot-diff-table__amount">
                  {c.afterMinor === null ? "—" : toDecimalString(money(c.afterMinor, currency))}
                </td>
                <td className="snapshot-diff-table__amount">
                  {signedDecimal(c.deltaMinor, currency)}
                </td>
                <td>{STATUS_WORD[c.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DsSurface>
    </div>
  );
}
