import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MultiSelectChips } from "./multi-select-chips";

describe("MultiSelectChips (research multi-select-chips.md)", () => {
  it("is a labelled group of toggle chips, each exposing its state with aria-pressed", () => {
    render(
      <MultiSelectChips label="Labels" options={["Urgent", "Billing"]} initial={["Urgent"]} />,
    );
    expect(screen.getByRole("group", { name: "Labels" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Urgent" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "Billing" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("reports the full selection in list order after each toggle", () => {
    const onChange = vi.fn();
    render(
      <MultiSelectChips
        label="Labels"
        options={["Urgent", "Billing", "Bug"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Bug" }));
    fireEvent.click(screen.getByRole("button", { name: "Urgent" }));
    expect(onChange).toHaveBeenLastCalledWith(["Urgent", "Bug"]);
  });

  it("says so when there are no labels", () => {
    render(<MultiSelectChips options={[]} />);
    expect(screen.getByText("No labels to choose from.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MultiSelectChips label="Labels" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container chips (min-width: 640px)");
    const root = container.querySelector("[data-chips-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
