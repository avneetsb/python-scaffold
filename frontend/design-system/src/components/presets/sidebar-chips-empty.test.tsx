import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MultiSelectChips } from "./multi-select-chips";
import { Sidebars } from "./sidebars";

/** State matrix: empty choices say so; a collapsed rail hides its items and reports the new state. */
describe("sidebar and multi-select chip states", () => {
  it("says so when there are no labels to choose", () => {
    render(<MultiSelectChips options={[]} label="Labels" />);
    expect(screen.getByText("No labels to choose from.")).toBeTruthy();
  });

  it("reports the full selection in list order", () => {
    const onChange = vi.fn();
    render(<MultiSelectChips options={["A", "B", "C"]} initial={["C"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "A" }));
    expect(onChange).toHaveBeenLastCalledWith(["A", "C"]);
  });

  it("says so when an expanded rail has no pages", () => {
    render(<Sidebars items={[]} />);
    expect(screen.getByText("No pages in this section.")).toBeTruthy();
  });

  it("hides its items when collapsed and reports the state", () => {
    const onToggle = vi.fn();
    render(<Sidebars items={["Home"]} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Collapse" }));
    expect(screen.queryByText("Home")).toBeNull();
    expect(onToggle).toHaveBeenCalledWith(true);
  });
});
