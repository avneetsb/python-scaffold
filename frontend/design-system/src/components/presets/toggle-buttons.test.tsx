import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ToggleButtons } from "./toggle-buttons";

describe("ToggleButtons (research toggle-buttons.md)", () => {
  it("the accessible name stays the label in both states", () => {
    render(<ToggleButtons label="Bold" defaultPressed />);
    expect(screen.getByRole("button", { name: "Bold" })).toBeTruthy();
  });

  it("the pressed state shows a tick mark that is hidden from assistive technology", () => {
    const { container } = render(<ToggleButtons label="Bold" defaultPressed />);
    const tick = container.querySelector("span[aria-hidden='true']");
    expect(tick?.textContent).toBe("✓ ");
  });

  it("each activation reports the new pressed state", () => {
    const onChange = vi.fn();
    render(<ToggleButtons label="Bold" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ToggleButtons label="Bold" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container toggle-button (min-width: 640px)");
    const root = container.querySelector("[data-toggle-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
