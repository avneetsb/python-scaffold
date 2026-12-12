import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { IndeterminateTriStateCheckboxes } from "./indeterminate-tri-state-checkboxes";

describe("IndeterminateTriStateCheckboxes (research indeterminate-tri-state-checkboxes.md)", () => {
  it("the parent select-all selects every item, and clears them when all are selected", () => {
    const onChange = vi.fn();
    render(
      <IndeterminateTriStateCheckboxes
        label="Select all"
        items={["Email", "SMS"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(onChange).toHaveBeenLastCalledWith(["Email", "SMS"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("the parent is mixed (indeterminate) when some but not all items are selected", () => {
    render(<IndeterminateTriStateCheckboxes label="Select all" items={["Email", "SMS"]} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Email" }));
    const parent = screen.getByRole("checkbox", { name: "Select all" }) as HTMLInputElement;
    expect(parent.checked).toBe(false);
    expect(parent.indeterminate).toBe(true);
  });

  it("an item toggles on its own and reports the selection", () => {
    const onChange = vi.fn();
    render(
      <IndeterminateTriStateCheckboxes
        label="Select all"
        items={["Email", "SMS"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "SMS" }));
    expect(onChange).toHaveBeenLastCalledWith(["SMS"]);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<IndeterminateTriStateCheckboxes label="Select all" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container tri-state (min-width: 640px)");
    const root = container.querySelector("[data-tri-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
