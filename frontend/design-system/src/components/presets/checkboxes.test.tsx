import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Checkboxes } from "./checkboxes";

describe("Checkboxes (research checkboxes.md)", () => {
  it("is a checkbox named by its label", () => {
    render(<Checkboxes label="Accept terms" />);
    expect(screen.getByRole("checkbox", { name: "Accept terms" })).toBeTruthy();
  });

  it("reports the new checked state on each change", () => {
    const onChange = vi.fn();
    render(<Checkboxes label="Accept terms" onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Accept terms" }) as HTMLInputElement;
    fireEvent.click(box);
    expect(onChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(box);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("starts checked when defaultChecked is set", () => {
    render(<Checkboxes label="Accept terms" defaultChecked />);
    expect(
      (screen.getByRole("checkbox", { name: "Accept terms" }) as HTMLInputElement).checked,
    ).toBe(true);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Checkboxes label="Accept terms" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container checkbox (min-width: 640px)");
    const root = container.querySelector("[data-checkbox-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
