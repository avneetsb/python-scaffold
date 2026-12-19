import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Sidebars } from "./sidebars";

describe("Sidebars (research sidebars.md)", () => {
  it("is a labelled rail whose toggle exposes the expanded state", () => {
    render(<Sidebars label="Main" />);
    expect(screen.getByRole("complementary", { name: "Main" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Collapse" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  it("collapses to the toggle and reports the collapsed state", () => {
    const onToggle = vi.fn();
    render(<Sidebars label="Main" onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Collapse" }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("button", { name: "Expand" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Sidebars label="Main" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container sidebar (min-width: 640px)");
    const root = container.querySelector("[data-sidebar-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
