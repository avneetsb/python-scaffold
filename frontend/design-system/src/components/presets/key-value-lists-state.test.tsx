import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { KeyValueLists } from "./key-value-lists";

/** State matrix: an empty record says so, and a populated one lists every fact with its value. */
describe("KeyValueLists states", () => {
  it("says so when there are no entries instead of rendering an empty list", () => {
    render(<KeyValueLists entries={[]} label="Account" />);
    expect(screen.getByText("No details recorded.")).toBeTruthy();
    expect(screen.queryByRole("definition")).toBeNull();
  });

  it("lists each key with its value", () => {
    render(<KeyValueLists entries={[{ key: "Plan", value: "Team" }]} />);
    expect(screen.getByText("Plan")).toBeTruthy();
    expect(screen.getByText("Team")).toBeTruthy();
  });
});
