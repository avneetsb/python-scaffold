import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  diffSnapshots,
  diffSummary,
  SnapshotDiffTable,
  signedDecimal,
} from "./snapshot-diff-table";

// Research fin-compare-extra.md: rows are compared by key and tagged added, removed or updated; the default view shows
// only changed rows. Fixture (minor units, USD): Revenue 100000 -> 105000 (updated, +50.00); Cash 50000 unchanged;
// Debt 20000 removed (-200.00); Fees 1250 added (+12.50). Rows sort by key: Cash, Debt, Fees, Revenue.

const BEFORE = [
  { key: "Revenue", minor: 100000 },
  { key: "Cash", minor: 50000 },
  { key: "Debt", minor: 20000 },
];
const AFTER = [
  { key: "Revenue", minor: 105000 },
  { key: "Cash", minor: 50000 },
  { key: "Fees", minor: 1250 },
];

describe("diffSnapshots (research fin-compare-extra.md)", () => {
  it("tags each key added, removed, updated or unchanged, sorted by key", () => {
    const changes = diffSnapshots(BEFORE, AFTER);
    expect(changes.map((c) => [c.key, c.status])).toEqual([
      ["Cash", "unchanged"],
      ["Debt", "removed"],
      ["Fees", "added"],
      ["Revenue", "updated"],
    ]);
  });

  it("gives the exact change, with a missing side counted as zero", () => {
    const byKey = new Map(diffSnapshots(BEFORE, AFTER).map((c) => [c.key, c]));
    expect(byKey.get("Revenue")?.deltaMinor).toBe(5000n);
    expect(byKey.get("Debt")?.deltaMinor).toBe(-20000n);
    expect(byKey.get("Fees")?.deltaMinor).toBe(1250n);
    expect(byKey.get("Fees")?.beforeMinor).toBeNull();
    expect(byKey.get("Debt")?.afterMinor).toBeNull();
  });
});

describe("snapshot diff text", () => {
  it("writes the signed exact change and the summary counts", () => {
    expect(signedDecimal(5000n, "USD")).toBe("+50.00");
    expect(signedDecimal(-20000n, "USD")).toBe("-200.00");
    expect(signedDecimal(0n, "USD")).toBe("0.00");
    expect(diffSummary(diffSnapshots(BEFORE, AFTER))).toBe(
      "3 changed of 4 rows: 1 added, 1 removed, 1 updated.",
    );
  });
});

describe("SnapshotDiffTable (research fin-compare-extra.md)", () => {
  it("shows only the changed rows by default, with status in words", () => {
    render(<SnapshotDiffTable before={BEFORE} after={AFTER} />);
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((r) => r.querySelector("th")?.textContent)).toEqual([
      "Debt",
      "Fees",
      "Revenue",
    ]);
    const revenue = within(rows[2] as HTMLElement).getAllByRole("cell");
    expect(revenue.map((c) => c.textContent)).toEqual(["1000.00", "1050.00", "+50.00", "Updated"]);
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Key",
      "Before",
      "After",
      "Change",
      "Status",
    ]);
  });

  it("adds the unchanged rows when the checkbox is ticked", () => {
    render(<SnapshotDiffTable before={BEFORE} after={AFTER} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Show unchanged rows" }));
    const keys = screen
      .getAllByRole("row")
      .slice(1)
      .map((r) => r.querySelector("th")?.textContent);
    expect(keys).toEqual(["Cash", "Debt", "Fees", "Revenue"]);
    expect(screen.getByRole("row", { name: /Cash/ }).getAttribute("data-status")).toBe("unchanged");
  });

  it("names its region and emits its md container rule and containerType", () => {
    const { container } = render(<SnapshotDiffTable before={BEFORE} after={AFTER} />);
    expect(screen.getByRole("region", { name: "Snapshot diff table" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container snapshot-diff-table (min-width: 640px)",
    );
    const root = container.querySelector("[data-snapshot-diff-table-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("snapshot-diff-table");
  });
});
