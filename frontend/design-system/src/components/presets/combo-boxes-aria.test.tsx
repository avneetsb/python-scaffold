import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ComboBoxes, stepOption } from "./combo-boxes";

/** WAI-ARIA combobox pattern: arrow keys move a highlighted option, Enter chooses it, Escape closes. */
describe("ComboBoxes keyboard and ARIA", () => {
  it("wraps the highlighted option index at both ends", () => {
    expect(stepOption(0, 1, 3)).toBe(1);
    expect(stepOption(2, 1, 3)).toBe(0);
    expect(stepOption(0, -1, 3)).toBe(2);
    expect(stepOption(0, 1, 0)).toBe(-1);
  });

  it("announces the highlighted option and chooses it with Enter", () => {
    const onSelect = vi.fn();
    render(<ComboBoxes options={["Berlin", "Tokyo"]} onSelect={onSelect} />);
    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const active = input.getAttribute("aria-activedescendant");
    expect(active).toBeTruthy();
    expect(document.getElementById(active as string)?.textContent).toBe("Tokyo");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("Tokyo");
  });

  it("reports the expanded state and closes on Escape", () => {
    render(<ComboBoxes options={["Berlin"]} />);
    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBe(screen.getByRole("listbox").id);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ComboBoxes label="City" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container combo (min-width: 640px)");
    const root = container.querySelector("[data-combo-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
