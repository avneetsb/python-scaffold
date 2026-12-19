import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ActionLists } from "./action-lists";
import { DefinitionLists } from "./definition-lists";

/** State matrix: an empty list says so; a disabled action is shown but cannot run; a missing definition is marked. */
describe("action and definition list states", () => {
  it("says so when there are no actions", () => {
    render(<ActionLists actions={[]} />);
    expect(screen.getByText("No actions available.")).toBeTruthy();
  });

  it("does not run a disabled action", () => {
    const onRun = vi.fn();
    render(<ActionLists actions={[{ id: "move", label: "Move", disabled: true }]} onRun={onRun} />);
    fireEvent.click(screen.getByRole("button", { name: "Move" }));
    expect(onRun).not.toHaveBeenCalled();
  });

  it("says so when there are no terms", () => {
    render(<DefinitionLists terms={[]} />);
    expect(screen.getByText("No terms defined.")).toBeTruthy();
  });

  it("marks a term with no definition with a dash", () => {
    render(<DefinitionLists terms={[{ term: "Proxy", definition: null }]} />);
    expect(screen.getByText("—")).toBeTruthy();
  });
});
