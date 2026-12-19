import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CollapsibleNavigationRails } from "./collapsible-navigation-rails";

describe("CollapsibleNavigationRails (research collapsible-navigation-rails.md)", () => {
  it("is a navigation landmark whose toggle reports the expanded state", () => {
    render(<CollapsibleNavigationRails defaultCollapsed={true} />);
    expect(screen.getByRole("navigation", { name: "Rail" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Expand" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("expands and collapses on toggle and reports the collapsed state", () => {
    const onToggle = vi.fn();
    render(<CollapsibleNavigationRails defaultCollapsed={true} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    expect(onToggle).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Collapse" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CollapsibleNavigationRails />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container rail (min-width: 640px)");
    const root = container.querySelector("[data-rail-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
