import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenus, menuIndex } from "./dropdown-menus";

/** WAI-ARIA menu button: focus moves into the menu, arrow and Home/End keys move between items, Escape returns focus. */
describe("DropdownMenus keyboard and ARIA", () => {
  it("moves between items with wrap-around, Home and End", () => {
    expect(menuIndex(0, "ArrowDown", 3)).toBe(1);
    expect(menuIndex(2, "ArrowDown", 3)).toBe(0);
    expect(menuIndex(0, "ArrowUp", 3)).toBe(2);
    expect(menuIndex(1, "End", 3)).toBe(2);
    expect(menuIndex(2, "Home", 3)).toBe(0);
    expect(menuIndex(1, "a", 3)).toBe(1);
    expect(menuIndex(0, "ArrowDown", 0)).toBe(-1);
  });

  it("focuses the first item on open and links the trigger to the menu", () => {
    render(<DropdownMenus items={["Rename", "Duplicate"]} />);
    const trigger = screen.getByRole("button", { name: /actions/i });
    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    expect(trigger.getAttribute("aria-controls")).toBe(menu.id);
    expect(document.activeElement?.textContent).toBe("Rename");
  });

  it("moves focus with ArrowDown and returns it to the trigger on Escape", () => {
    render(<DropdownMenus items={["Rename", "Duplicate"]} />);
    const trigger = screen.getByRole("button", { name: /actions/i });
    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("Duplicate");
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("reports the chosen item and returns focus to the trigger", () => {
    const onSelect = vi.fn();
    render(<DropdownMenus items={["Rename", "Duplicate"]} onSelect={onSelect} />);
    const trigger = screen.getByRole("button", { name: /actions/i });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(onSelect).toHaveBeenCalledWith("Duplicate");
    expect(document.activeElement).toBe(trigger);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DropdownMenus label="Actions" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container dropdown (min-width: 640px)");
    const root = container.querySelector("[data-dropdown-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
