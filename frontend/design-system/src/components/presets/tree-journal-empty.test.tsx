import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DoubleEntryJournalTables } from "./double-entry-journal-tables";
import { TreeGrids } from "./tree-grids";

/** State matrix: an empty tree or journal says so; an unbalanced entry is flagged, never hidden. */
describe("tree and journal empty states", () => {
  it("says so when a tree has no nodes", () => {
    render(<TreeGrids nodes={[]} label="Files" />);
    expect(screen.getByText("No files to show.")).toBeTruthy();
    expect(screen.queryByRole("tree")).toBeNull();
  });

  it("says so when a journal has no entries", () => {
    render(<DoubleEntryJournalTables entries={[]} label="Journal" />);
    expect(screen.getByText("No journal entries for this period.")).toBeTruthy();
  });

  it("flags an entry whose debit and credit differ", () => {
    const { container } = render(
      <DoubleEntryJournalTables entries={[{ id: "J-9", debitCents: 300, creditCents: 100 }]} />,
    );
    expect(screen.getByText("Off by 200")).toBeTruthy();
    expect(container.querySelector("tr")?.getAttribute("data-balanced")).toBe("false");
  });
});
