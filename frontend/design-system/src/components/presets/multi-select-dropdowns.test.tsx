import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MultiSelectDropdowns, toggleOption } from "./multi-select-dropdowns";

describe("MultiSelectDropdowns (research multi-select-dropdowns.md)", () => {
  it("toggles an option on or off and keeps the list order", () => {
    expect(toggleOption(["A", "B", "C"], ["C"], "A")).toEqual(["A", "C"]);
    expect(toggleOption(["A", "B", "C"], ["A", "C"], "C")).toEqual(["A"]);
  });

  it("groups the choices under the label and reports the full selection in list order", () => {
    const onChange = vi.fn();
    render(
      <MultiSelectDropdowns
        label="Channels"
        options={["Email", "SMS", "Push"]}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("group", { name: "Channels" })).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "Push" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Email" }));
    expect(onChange).toHaveBeenLastCalledWith(["Email", "Push"]);
  });

  it("says so when there are no options", () => {
    render(<MultiSelectDropdowns options={[]} />);
    expect(screen.getByText("No channels to choose from.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MultiSelectDropdowns label="Channels" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container multi-select (min-width: 640px)");
    const root = container.querySelector("[data-multi-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
