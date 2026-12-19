import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ToggleSwitches } from "./toggle-switches";

describe("ToggleSwitches (research toggle-switches.md)", () => {
  it("renders an on and off switch that starts off by default", () => {
    render(<ToggleSwitches />);
    const sw = screen.getByRole("switch");
    expect(sw.getAttribute("aria-checked")).toBe("false");
  });

  it("starts on when defaultChecked is set", () => {
    render(<ToggleSwitches defaultChecked />);
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true");
  });

  it("reports the new state on each change", () => {
    const onChange = vi.fn();
    render(<ToggleSwitches onChange={onChange} />);
    const sw = screen.getByRole("switch") as HTMLInputElement;
    fireEvent.click(sw);
    expect(onChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(sw);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ToggleSwitches />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container switch (min-width: 640px)");
    const root = container.querySelector("[data-switch-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
